# Mise en service ESP32 — MQ-135 + DHT22

## Bibliothèques Arduino IDE
Installer via le gestionnaire de bibliothèques :
- **PubSubClient** (Nick O'Leary)
- **ArduinoJson** (Benoit Blanchon)
- **DHTesp** (BeeGee Tokyo)

Carte : ESP32 Dev Module / ESP32 DevKit V1. Moniteur série : 115200 bauds.

## Broches utilisées par `main.ino`
- MQ-135 AO : GPIO34, via diviseur
- DHT22 DATA : GPIO4 ; VCC 3V3 ; GND commun
- LED verte : GPIO2 ; LED orange : GPIO18 ; LED rouge : GPIO19 (une résistance 220–330 ohms en série par LED)
- Buzzer : GPIO25. Pour un buzzer qui consomme trop pour un GPIO, utiliser un transistor NPN et une alimentation adaptée.
- MQ-135 : VCC VIN/5V ; GND commun ; DO non connecté.

### Diviseur MQ-135 — important
Avec deux résistances de 10 kΩ disponibles : MQ-135 AO → résistance 10 kΩ → point milieu/GPIO34 ; point milieu → résistance 10 kΩ → GND. Cela divise approximativement la tension par deux (5 V devient 2,5 V). Ne reliez jamais directement AO 5 V au GPIO ESP32.

## Avant téléversement
Dans `main.ino`, remplacer `WIFI_SSID` et `WIFI_PASSWORD`. Garder `DEVICE_ID` identique au `deviceId` du nœud MongoDB/ZoneSensor, si le nœud est déjà créé. Les seuils MQ-135 sont provisoires : `1000` et `1400` en lecture ADC brute. Le chiffre 1400 observé pendant un essai n'est pas une concentration ppm et doit être recalibré après stabilisation du capteur.

## Topics
`kit-esp32/14/B/ferdaous-mariam/telemetry`
`kit-esp32/14/B/ferdaous-mariam/command`
`kit-esp32/14/B/ferdaous-mariam/status`

Payload telemetry : `source: "real"`, `mq135Raw`, `gasDetected`, température/humidité si le DHT22 répond, `indexLevel` et `ledState`. Les anciennes données `pm25`/`co2` restent acceptées par le backend pour le simulateur.

## Vérification backend
Depuis `backend/` : `npm.cmd start`. Vérifier les logs `[MQTT] Backend connecté` puis `[MQTT] Abonné à telemetry/status/alerts`. Créer dans MongoDB un ZoneSensor avec `deviceId` égal à `air-node-esp32-01` et sa zone. Les mesures arrivent même si le nœud n'existe pas encore, mais son statut/LED ne pourra être synchronisé dans ZoneSensor.

## Limite d'horodatage
Le firmware publie le champ timestamp vide dans cette version minimale; le backend attribue donc l'heure de réception. Cela évite un faux horodatage tant que NTP n'est pas configuré.
