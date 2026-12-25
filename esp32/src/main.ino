#include <WiFi.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>
#include <DHTesp.h>

// ================= WIFI / MQTT =================
const char* WIFI_SSID = "REMPLACER_PAR_NOM_WIFI";
const char* WIFI_PASSWORD = "REMPLACER_PAR_MOT_DE_PASSE";
const char* MQTT_HOST = "broker.emqx.io";
const uint16_t MQTT_PORT = 1883;
const char* DEVICE_ID = "air-node-esp32-01";
const char* ZONE_NAME = "Zone A - Salle TP";
const char* BASE_TOPIC = "kit-esp32/14/B/ferdaous-mariam";

// ================= BROCHES (montage retenu) =================
const int MQ135_PIN = 34;       // AO via diviseur de tension
const int DHT_PIN = 4;          // DHT22 module 3 broches
const int LED_GREEN_PIN = 2;    // LED verte
const int LED_AMBER_PIN = 18;   // LED orange
const int LED_RED_PIN = 19;     // LED rouge
const int BUZZER_PIN = 25;      // buzzer via transistor si nécessaire

// Valeurs initiales à calibrer dans l'air propre.
const int MQ135_GAS_THRESHOLD = 1400;
const int MQ135_GOOD_MAX = 1000;
const int MQ135_MODERATE_MAX = 1400;
const unsigned long PUBLISH_INTERVAL_MS = 5000;

WiFiClient wifiClient;
PubSubClient mqttClient(wifiClient);
DHTesp dht;
unsigned long lastPublish = 0;
String currentLedState = "GREEN";
bool commandOverride = false;

String topic(const char* suffix) {
  return String(BASE_TOPIC) + "/" + suffix;
}

void setLed(const String& state) {
  digitalWrite(LED_GREEN_PIN, state == "GREEN" ? HIGH : LOW);
  digitalWrite(LED_AMBER_PIN, state == "AMBER" ? HIGH : LOW);
  digitalWrite(LED_RED_PIN, state == "RED" ? HIGH : LOW);
  currentLedState = state;
  digitalWrite(BUZZER_PIN, state == "RED" ? HIGH : LOW);
}

String classifyMq135(int raw, bool gasDetected) {
  if (gasDetected || raw > MQ135_MODERATE_MAX) return "mauvais";
  if (raw > MQ135_GOOD_MAX) return "moyen";
  return "bon";
}

String ledForIndex(const String& level) {
  if (level == "bon") return "GREEN";
  if (level == "moyen") return "AMBER";
  return "RED";
}

void mqttCallback(char* incomingTopic, byte* payload, unsigned int length) {
  String received;
  for (unsigned int i = 0; i < length; i++) received += (char)payload[i];
  String commandTopic = topic("command");
  if (String(incomingTopic) != commandTopic) return;

  StaticJsonDocument<256> doc;
  if (deserializeJson(doc, received)) {
    Serial.println("[MQTT] Commande JSON invalide");
    return;
  }
  const char* target = doc["deviceId"] | "";
  const char* led = doc["ledState"] | "";
  if (String(target) != DEVICE_ID) return; // ignorer les commandes des autres nœuds
  String state = String(led);
  if (state == "GREEN" || state == "AMBER" || state == "RED" || state == "OFF") {
    commandOverride = true;
    setLed(state);
    Serial.println("[MQTT] Commande LED reçue: " + state);
  }
}

void connectWiFi() {
  if (WiFi.status() == WL_CONNECTED) return;
  Serial.print("[WiFi] Connexion");
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  unsigned long started = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - started < 20000) {
    delay(500);
    Serial.print(".");
  }
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n[WiFi] Connecté, IP: " + WiFi.localIP().toString());
  } else {
    Serial.println("\n[WiFi] Échec; nouvelle tentative plus tard");
  }
}

void publishStatus(const char* state) {
  StaticJsonDocument<192> doc;
  doc["deviceId"] = DEVICE_ID;
  doc["status"] = state;
  doc["timestamp"] = (uint32_t)(millis() / 1000);
  char buffer[192];
  serializeJson(doc, buffer);
  mqttClient.publish(topic("status").c_str(), buffer, true);
}

void connectMqtt() {
  if (mqttClient.connected() || WiFi.status() != WL_CONNECTED) return;
  String clientId = "esp32-" + String(DEVICE_ID) + "-" + String((uint32_t)ESP.getEfuseMac(), HEX);
  StaticJsonDocument<128> willDoc;
  willDoc["deviceId"] = DEVICE_ID;
  willDoc["status"] = "offline";
  char willMessage[128];
  serializeJson(willDoc, willMessage);

  if (mqttClient.connect(clientId.c_str(), topic("status").c_str(), 1, true, willMessage)) {
    Serial.println("[MQTT] Connecté au broker EMQX");
    mqttClient.subscribe(topic("command").c_str());
    publishStatus("online");
  } else {
    Serial.printf("[MQTT] Échec connexion, état=%d\n", mqttClient.state());
  }
}

void publishTelemetry() {
  int mqRaw = analogRead(MQ135_PIN);
  bool gasDetected = mqRaw >= MQ135_GAS_THRESHOLD;
  TempAndHumidity climate = dht.getTempAndHumidity();
  bool dhtValid = !isnan(climate.temperature) && !isnan(climate.humidity);

  String indexLevel = classifyMq135(mqRaw, gasDetected);
  if (!commandOverride) setLed(ledForIndex(indexLevel));

  StaticJsonDocument<512> doc;
  doc["deviceId"] = DEVICE_ID;
  doc["zone"] = ZONE_NAME;
  doc["timestamp"] = ""; // le backend attribue l'heure de réception
  doc["source"] = "real";
  doc["mq135Raw"] = mqRaw;
  doc["gasDetected"] = gasDetected;
  if (dhtValid) {
    doc["temperature"] = climate.temperature;
    doc["humidity"] = climate.humidity;
  }
  doc["indexLevel"] = indexLevel;
  doc["ledState"] = currentLedState;

  char buffer[512];
  size_t needed = serializeJson(doc, buffer, sizeof(buffer));
  if (needed > 0 && mqttClient.publish(topic("telemetry").c_str(), buffer)) {
    Serial.printf("[SENSOR] MQ135=%d | Gaz=%s | Temp=", mqRaw, gasDetected ? "OUI" : "NON");
    if (dhtValid) Serial.printf("%.1f C | Humidite=%.1f %%", climate.temperature, climate.humidity);
    else Serial.print("DHT22 erreur");
    Serial.printf(" | Index=%s | LED=%s\n", indexLevel.c_str(), currentLedState.c_str());
  } else {
    Serial.println("[MQTT] Publication telemetry échouée");
  }
}

void setup() {
  Serial.begin(115200);
  delay(500);
  pinMode(LED_GREEN_PIN, OUTPUT);
  pinMode(LED_AMBER_PIN, OUTPUT);
  pinMode(LED_RED_PIN, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  setLed("OFF");
  analogReadResolution(12);
  analogSetPinAttenuation(MQ135_PIN, ADC_11db);
  dht.setup(DHT_PIN, DHTesp::DHT22);
  mqttClient.setServer(MQTT_HOST, MQTT_PORT);
  mqttClient.setCallback(mqttCallback);
  mqttClient.setBufferSize(512);
  connectWiFi();
}

void loop() {
  if (WiFi.status() != WL_CONNECTED) connectWiFi();
  if (!mqttClient.connected()) connectMqtt();
  mqttClient.loop();
  if (mqttClient.connected() && millis() - lastPublish >= PUBLISH_INTERVAL_MS) {
    lastPublish = millis();
    publishTelemetry();
  }
  delay(10);
}
