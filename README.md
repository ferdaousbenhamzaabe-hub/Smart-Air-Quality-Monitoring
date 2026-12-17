# Smart Air Quality Monitoring — Sujet 14

**Équipe B — Binôme : ferdaous-mariam**

## Description
Système de surveillance de la qualité de l'air par zones (PM2.5, CO2, température, humidité)
avec indice pédagogique (bon / moyen / mauvais), classement des zones, recommandations
d'aération et pilotage d'une LED d'alerte à distance via MQTT (EMQX).

## Prérequis
- Node.js 18+
- MongoDB
- Git

## Broker MQTT (EMQX)
- Broker public : `broker.emqx.io`
- Port TCP : `1883`
- Port TLS : `8883`
- WebSocket : `8083` (`/mqtt`)

## Topics MQTT
- `kit-esp32/14/B/ferdaous-mariam/telemetry`
- `kit-esp32/14/B/ferdaous-mariam/command`
- `kit-esp32/14/B/ferdaous-mariam/status`
- `kit-esp32/14/B/ferdaous-mariam/alerts`

## Installation
```bash
git clone https://github.com/ferdaousbenhamzaabe-hub/Smart-Air-Quality-Monitoring.git
cd Smart-Air-Quality-Monitoring