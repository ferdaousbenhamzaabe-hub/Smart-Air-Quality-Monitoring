// Smart Air Quality Monitoring — Sujet 14, Équipe B (ferdaous-mariam)
// Firmware ESP32 (Wi-Fi + MQTT EMQX) — Mode simulation ou capteurs réels
// Reconnexion non bloquante (millis()), LWT offline, commande LED

#include <WiFi.h>
#include <PubSubClient.h>

// ====== Configuration ======
#define USE_SIMULATED_SENSOR true   // true = valeurs simulées (sans capteur)

const char* WIFI_SSID     = "YOUR_WIFI_SSID";
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";

const char* MQTT_HOST = "broker.emqx.io";
const int   MQTT_PORT = 1883;
const char* MQTT_USER = "";          // broker public : vide
const char* MQTT_PASS = "";

const char* TEAM_LEVEL = "B";
const char* TEAM       = "ferdaous-mariam";

String baseTopic;
String topicTelemetry, topicCommand, topicStatus, topicAlerts;

const char* DEVICE_ID = "air-node-01";
const char* ZONE      = "Zone A - Salle TP";

// Broche LED (adaptable selon câblage)
const int LED_PIN = 2;
const int LED_RED_PIN = 25;
const int LED_AMBER_PIN = 26;
const int LED_GREEN_PIN = 27;

WiFiClient espClient;
PubSubClient mqtt(espClient);

unsigned long lastTelemetry = 0;
unsigned long lastReconnect = 0;
const unsigned long TELEMETRY_INTERVAL = 5000;
const unsigned long RECONNECT_INTERVAL = 5000;

String currentLedState = "OFF";

// ====== Utilitaires ======
void setLedState(const String& state) {
  currentLedState = state;
  // LED simple : HIGH si alerte (RED), sinon LOW
  digitalWrite(LED_PIN, state == "RED" ? HIGH : LOW);

  // Optionnel : 3 LEDs distinctes
  digitalWrite(LED_RED_PIN,   state == "RED"   ? HIGH : LOW);
  digitalWrite(LED_AMBER_PIN, state == "AMBER" ? HIGH : LOW);
  digitalWrite(LED_GREEN_PIN, state == "GREEN" ? HIGH : LOW);
}

void publishTelemetry() {
  float temperature = 22.4;
  float humidity    = 48.0;
  float pm25        = 38.5;
  int   co2         = 920;

  if (USE_SIMULATED_SENSOR) {
    pm25 = 20.0 + (random(0, 550) / 10.0);   // 20..75
    co2  = 700 + random(0, 700);              // 700..1400
  }
  // Sinon : lire capteur réel (DHT22, MQ-135, PMS5003) ici

  String indexLevel;
  if (pm25 <= 15.0 && co2 <= 800)      indexLevel = "bon";
  else if (pm25 <= 35.0 && co2 <= 1200) indexLevel = "moyen";
  else                                  indexLevel = "mauvais";

  String ledState = (indexLevel == "bon") ? "GREEN"
                  : (indexLevel == "moyen") ? "AMBER" : "RED";

  String payload = "{";
  payload += "\"deviceId\":\"" + String(DEVICE_ID) + "\",";
  payload += "\"zone\":\"" + String(ZONE) + "\",";
  payload += "\"timestamp\":\"" + String(millis()) + "\","; // idéalement ISO8601
  payload += "\"source\":\"" + String(USE_SIMULATED_SENSOR ? "simulated" : "real") + "\",";
  payload += "\"temperature\":" + String(temperature, 1) + ",";
  payload += "\"humidity\":" + String(humidity, 1) + ",";
  payload += "\"pm25\":" + String(pm25, 1) + ",";
  payload += "\"co2\":" + String(co2) + ",";
  payload += "\"indexLevel\":\"" + indexLevel + "\",";
  payload += "\"ledState\":\"" + ledState + "\"}";

  mqtt.publish(topicTelemetry.c_str(), payload.c_str());
  Serial.println("[TELEMETRY] " + payload);
}

// ====== MQTT callback ======
void onMqttMessage(char* topic, byte* payload, unsigned int length) {
  String msg;
  for (unsigned int i = 0; i < length; i++) msg += (char)payload[i];

  if (String(topic) == topicCommand) {
    // Commande structurée attendue : {"ledState":"RED"} ou "RED"
    String led = "";
    if (msg.indexOf("{") >= 0) {
      int idx = msg.indexOf("\"ledState\"");
      if (idx >= 0) {
        int q1 = msg.indexOf("\"", idx + 11);
        int q2 = msg.indexOf("\"", q1 + 1);
        if (q1 >= 0 && q2 > q1) led = msg.substring(q1 + 1, q2);
      }
    } else {
      led = msg;
    }

    if (led == "GREEN" || led == "AMBER" || led == "RED" || led == "OFF") {
      setLedState(led);
      Serial.println("[COMMAND] LED -> " + led);
    } else {
      Serial.println("[COMMAND] payload invalide ignoré: " + msg);
    }
  }
}

// ====== Reconnexions non bloquantes ======
void ensureWifi() {
  if (WiFi.status() == WL_CONNECTED) return;
  Serial.println("[WIFI] reconnexion...");
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
}

void ensureMqtt() {
  if (mqtt.connected()) return;
  unsigned long now = millis();
  if (now - lastReconnect < RECONNECT_INTERVAL) return;
  lastReconnect = now;

  Serial.println("[MQTT] tentative de connexion...");
  String clientId = String("esp32-") + DEVICE_ID;
  bool ok = mqtt.connect(
    clientId.c_str(),
    MQTT_USER, MQTT_PASS,
    topicStatus.c_str(), 1, true, "offline"
  );
  if (ok) {
    Serial.println("[MQTT] connecté");
    mqtt.publish(topicStatus.c_str(), "online", true);
    mqtt.subscribe(topicCommand.c_str());
  } else {
    Serial.println("[MQTT] échec, code=" + String(mqtt.state()));
  }
}

// ====== Setup ======
void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
  pinMode(LED_RED_PIN, OUTPUT);
  pinMode(LED_AMBER_PIN, OUTPUT);
  pinMode(LED_GREEN_PIN, OUTPUT);
  setLedState("OFF");

  baseTopic     = String("kit-esp32/14/") + TEAM_LEVEL + "/" + TEAM;
  topicTelemetry = baseTopic + "/telemetry";
  topicCommand   = baseTopic + "/command";
  topicStatus    = baseTopic + "/status";
  topicAlerts    = baseTopic + "/alerts";

  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  mqtt.setServer(MQTT_HOST, MQTT_PORT);
  mqtt.setCallback(onMqttMessage);
  mqtt.setKeepAlive(30);
}

// ====== Loop non bloquant ======
void loop() {
  ensureWifi();
  ensureMqtt();
  mqtt.loop();

  unsigned long now = millis();
  if (mqtt.connected() && now - lastTelemetry >= TELEMETRY_INTERVAL) {
    lastTelemetry = now;
    publishTelemetry();
  }
}