# Nœud ESP32 — Smart Air Quality Monitoring (Sujet 14)

Équipe : **B** — Binôme : **ferdaous-mariam**

## Broker MQTT (EMQX)
- Broker public : `broker.emqx.io`
- Port TCP : `1883` (développement)
- Port TLS : `8883` (chiffré)
- WebSocket : `8083` (chemin `/mqtt`)
- WSS : `8084` (chemin `/mqtt`)
- Authentification : aucune (broker public de développement)

## Topics MQTT
- `kit-esp32/14/B/ferdaous-mariam/telemetry` : mesures JSON
- `kit-esp32/14/B/ferdaous-mariam/command` : commandes LED / alerte
- `kit-esp32/14/B/ferdaous-mariam/status` : LWT online/offline
- `kit-esp32/14/B/ferdaous-mariam/alerts` : alertes qualité de l'air

## Format JSON minimum
```json
{
  "deviceId": "air-node-01",
  "zone": "Zone A - Salle TP",
  "timestamp": "2026-01-15T10:30:00Z",
  "source": "simulated", //real : en cas de ESP32 physic
  "temperature": 22.4,
  "humidity": 48.0,
  "pm25": 38.5,
  "co2": 920,
  "indexLevel": "moyen",
  "ledState": "AMBER"
}```