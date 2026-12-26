# Nœud ESP32 — Smart Air Quality Monitoring

**Projet :** Smart Air Quality Monitoring — Sujet 14  
**Équipe :** B  
**Binôme :** ferdaous benhamza-maryam laftit

Ce dossier contient les éléments liés à la communication MQTT du nœud ESP32 avec le backend du système de surveillance de la qualité de l'air.

## 1. Broker MQTT

Le projet utilise le broker public **EMQX** pour assurer la communication entre les nœuds ESP32 et le backend.

| Paramètre | Valeur |
|---|---|
| Broker | `broker.emqx.io` |
| Port TCP | `1883` |
| Port TLS | `8883` |
| WebSocket | `8083` — chemin `/mqtt` |
| WebSocket sécurisé | `8084` — chemin `/mqtt` |
| Authentification | Aucune |

**Remarque :** le broker est public et utilisé pour le développement et les tests. Il ne nécessite pas d'identifiants de connexion.

## 2. Topics MQTT

Les échanges MQTT utilisent le préfixe suivant :

```text
kit-esp32/14/B/ferdaous-mariam/
```

Les topics utilisés sont :

| Topic | Description |
|---|---|
| `telemetry` | Publication des mesures sous format JSON. |
| `command` | Réception des commandes de contrôle de la LED. |
| `status` | État de connexion du nœud : `online` ou `offline`. |
| `alerts` | Publication des alertes liées à la qualité de l'air. |

Les noms complets des topics sont :

```text
kit-esp32/14/B/ferdaous-mariam/telemetry
kit-esp32/14/B/ferdaous-mariam/command
kit-esp32/14/B/ferdaous-mariam/status
kit-esp32/14/B/ferdaous-mariam/alerts
```

## 3. Format des données MQTT

Les mesures sont transmises au backend sous forme de messages JSON.

Exemple de message en mode simulation :

```json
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
```

### Description des champs

| Champ | Description |
|---|---|
| `deviceId` | Identifiant unique du nœud. |
| `zone` | Zone surveillée. |
| `timestamp` | Date et heure de la mesure. |
| `source` | Origine des données : `simulated` ou `real`. |
| `temperature` | Température mesurée. |
| `humidity` | Humidité mesurée. |
| `pm25` | Valeur PM2.5 utilisée dans le scénario de mesure. |
| `co2` | Valeur CO2 utilisée dans le scénario de mesure. |
| `indexLevel` | Niveau de qualité : `bon`, `moyen` ou `mauvais`. |
| `ledState` | État de la LED : `GREEN`, `AMBER`, `RED` ou `OFF`. |

**Important :** le champ `source` permet de distinguer les données simulées des données provenant du matériel réel. Les champs de l'exemple correspondent au scénario de simulation ; ils ne signifient pas que l'ESP32 mesure directement le PM2.5 et le CO2.

## 4. Modes de fonctionnement

Le système prévoit deux modes :

- **Mode `simulated` :** les mesures sont générées par le simulateur Node.js du backend, sans nécessiter de matériel physique.
- **Mode `real` :** les données proviennent du nœud ESP32 et de ses capteurs.

L'interface et le backend utilisent le champ `source` pour identifier l'origine des mesures.

## 5. Communication avec le backend

Le fonctionnement général repose sur les échanges suivants :

1. Le nœud publie ses mesures sur le topic `telemetry`.
2. Le backend reçoit et traite les données.
3. Le backend peut envoyer une commande sur le topic `command`.
4. Le nœud reçoit la commande et met à jour l'état de la LED.
5. Le nœud publie son état de connexion sur le topic `status`.
6. Les alertes peuvent être transmises sur le topic `alerts`.

Le mécanisme **Last Will and Testament (LWT)** permet de signaler une déconnexion inattendue du nœud à travers le topic `status`.

## 6. Documentation complémentaire

Pour les informations concernant le montage physique, les branchements, les bibliothèques Arduino, la configuration Wi-Fi et les procédures de test, consulter :

- `README_TESTS.md`
- `src/main.ino`

