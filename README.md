# Nœud ESP32 — Smart Air Quality Monitoring (Sujet 14)

## Broker MQTT (EMQX)
- Broker public : broker.emqx.io
- Port TCP : 1883
- Port TLS : 8883
- WebSocket : 8083
- Authentification : aucune (broker public de développement)

## Topics MQTT
- kit-esp32/14/A/<equipe>/telemetry
- kit-esp32/14/A/<equipe>/command
- kit-esp32/14/A/<equipe>/status
- kit-esp32/14/A/<equipe>/alerts

## Format JSON minimum
{
  "deviceId": "air-node-01",
  "zone": "Zone A - Salle TP",
  "timestamp": "2026-01-15T10:30:00Z",
  "source": "simulated",
  "temperature": 22.4,
  "humidity": 48.0,
  "pm25": 38.5,
  "co2": 920,
  "indexLevel": "moyen",
  "ledState": "AMBER"
}

## Mode simulation
#define USE_SIMULATED_SENSOR true