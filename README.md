# Smart Air Quality Monitoring — Sujet 14

**Équipe B — Binôme : ferdaous-mariam**

Système de surveillance de la qualité de l'air par zones avec :
- mesures MQTT (PM2.5, CO2, température, humidité) en temps réel
- indice pédagogique **bon / moyen / mauvais**
- classement des zones + recommandations d'aération
- alertes qualité de l'air et hors ligne (LWT)
- pilotage d'une LED d'alerte à distance
- backend REST sécurisé (JWT + bcrypt + rôles `ADMIN`/`USER`)
- journal d'audit
- mode `simulated` (sans matériel) et `real` (ESP32 + capteurs)

---

## 1. Prérequis

- **Node.js 18+**
- **MongoDB Atlas** (cluster M0 gratuit) — ou MongoDB local
- **Git**
- Compte **EMQX public** (`broker.emqx.io`) — aucun login nécessaire
- *(optionnel pour la démo matérielle)* ESP32 DevKit + LED + capteurs

---

## 2. Installation

```bash
git clone https://github.com/ferdaousbenhamzaabe-hub/Smart-Air-Quality-Monitoring.git
cd Smart-Air-Quality-Monitoring
```

### Backend

```bash
cd backend
npm install
cp .env.example .env
# éditer .env avec tes vraies valeurs (MONGODB_URI, JWT_SECRET, etc.)
```

### Frontend (React)

```bash
cd frontend
npm install
npm run dev
```

---

## 3. Variables d'environnement (`backend/.env`)

Copier depuis `backend/.env.example` :

| Variable | Description | Exemple |
|---|---|---|
| `MONGODB_URI` | Chaîne de connexion MongoDB Atlas | `mongodb+srv://user:pass@air-quality.xxxxx.mongodb.net/smart_air?retryWrites=true&w=majority` |
| `JWT_SECRET` | Secret de signature JWT | `change_me_avec_un_secret_long_et_aleatoire` |
| `JWT_EXPIRES_IN` | Durée de validité du JWT | `1h` |
| `PORT` | Port du serveur Express | `5000` |
| `MQTT_URL` | Broker MQTT (EMQX public) | `mqtt://broker.emqx.io:1883` |
| `MQTT_TEAM_LEVEL` | Niveau équipe (préfixe obligatoire) | `B` |
| `MQTT_TEAM` | Nom de l'équipe | `ferdaous-mariam` |
| `ADMIN_EMAIL` | Email du compte ADMIN (seed) | `admin@smartair.local` |
| `ADMIN_PASSWORD` | Mot de passe ADMIN (seed) | `Admin123!` |
| `ADMIN_NAME` | Nom du compte ADMIN | `Admin SmartAir` |

⚠️ **Ne jamais commiter `backend/.env`** (il est ignoré par `.gitignore`).

---

## 4. Broker MQTT (EMQX public)

- Broker : `broker.emqx.io`
- Port TCP : `1883` (développement) · Port TLS : `8883`
- WebSocket : `8083` (`/mqtt`) · WSS : `8084` (`/mqtt`)
- Aucune authentification (broker public de développement)

### Topics MQTT

Préfixe obligatoire : `kit-esp32/14/B/ferdaous-mariam/`

| Topic | Rôle |
|---|---|
| `kit-esp32/14/B/ferdaous-mariam/telemetry` | Mesures JSON (PM2.5, CO2, temp, humidité, indice, source, LED) |
| `kit-esp32/14/B/ferdaous-mariam/command` | Commandes LED/alerte (`GREEN`, `AMBER`, `RED`, `OFF`) |
| `kit-esp32/14/B/ferdaous-mariam/status` | Statut `online`/`offline` (LWT QoS 1 retain) |
| `kit-esp32/14/B/ferdaous-mariam/alerts` | Alertes qualité de l'air |

### Format JSON minimum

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

Le champ `source` vaut `"simulated"` (simulateur Node.js) ou `"real"` (ESP32 + capteurs). L'interface affiche clairement cette source.

---

## 5. Lancement

### Backend (serveur API + client MQTT)

```bash
cd backend
npm start
```

Attendu :
```text
[DB] Connecté à MongoDB Atlas
[API] Serveur démarré sur http://localhost:5000
[MQTT] Backend connecté à mqtt://broker.emqx.io:1883
[MQTT] Abonné à telemetry/status/alerts
```

### Seed ADMIN + nœuds de démonstration

```bash
node database/seed.js
```

Crée :
- ADMIN `admin@smartair.local` / `Admin123!` (modifiable via `.env`)
- 3 nœuds : `air-node-01` (Zone A), `air-node-02` (Zone B), `air-node-03` (Zone C)

### Simulateur multi-zones (mode `simulated`, sans ESP32)

```bash
cd backend
npm run simulate
```

Publie toutes les 5 secondes sur `telemetry` pour les 3 zones, simule des alertes `alerts` et des coupures `offline` (LWT) toutes les ~100 secondes.

### Frontend React

```bash
cd frontend
npm run dev
```

---

## 6. API REST (résumé)

Toutes les routes (sauf `/api/auth/*` et `/api/health`) exigent :
`Authorization: Bearer <JWT>`

| Méthode | Route | Rôle |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/nodes` | ADMIN/USER |
| POST | `/api/nodes` | ADMIN |
| PUT | `/api/nodes/:id` | ADMIN |
| DELETE | `/api/nodes/:id` | ADMIN |
| POST | `/api/nodes/:id/command` | ADMIN/USER (propriétaire) |
| GET | `/api/measurements` | ADMIN/USER (`?from=&to=&deviceId=&zone=&limit=`) |
| GET | `/api/measurements/latest` | ADMIN/USER (dernière mesure par deviceId) |
| GET | `/api/zones/ranking` | ADMIN/USER (classement + recommandations) |
| GET | `/api/zones/distribution` | ADMIN/USER (`$bucket` PM2.5) |
| GET | `/api/zones/summary` | ADMIN/USER (`$group` zone + indexLevel) |
| GET | `/api/alerts` | ADMIN/USER |
| PUT | `/api/alerts/:id/ack` | ADMIN |
| GET | `/api/audit` | ADMIN |

Collection Postman : `documentation/smart-air.postman_collection.json`.

---

## 7. Structure du projet

```text
smart-project/
├── esp32/
│   ├── src/main.ino
│   ├── config/
│   └── README.md                # topics, JSON, LWT, mode simulation
├── backend/
│   ├── src/{config,models,controllers,routes,services,middleware,mqtt}/
│   ├── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/{components,pages,services,contexts}/
│   ├── App.jsx
│   └── package.json
├── database/
│   ├── collections-et-index.md
│   ├── seed.js
│   └── documentation.md
├── documentation/
│   ├── rapports/
│   ├── diagrammes/              # 6 diagrammes PNG + sources PlantUML
│   ├── photos-prototype/
│   └── smart-air.postman_collection.json
└── README.md
```

---

## 8. Règles métier

### Indice pédagogique (`bon` / `moyen` / `mauvais`)

Défini par nœud selon ses seuils (`pm25GoodMax`, `pm25ModerateMax`, `co2GoodMax`, `co2ModerateMax`) :

- `bon` : PM2.5 ≤ `pm25GoodMax` ET CO2 ≤ `co2GoodMax`
- `moyen` : PM2.5 ≤ `pm25ModerateMax` ET CO2 ≤ `co2ModerateMax`
- `mauvais` : au-delà

### LED associée
- `bon` → `GREEN`
- `moyen` → `AMBER`
- `mauvais` → `RED`
- `OFF` → commande manuelle

### Recommandations d'aération
- Qualité bonne : aucune action requise
- Qualité moyenne : aération ponctuelle 10 min
- Qualité mauvaise : aération renforcée immédiate et vérification de la ventilation

---

## 9. Sécurité

- Mots de passe hashés avec **bcrypt** (`saltRounds = 10`)
- **JWT** avec expiration courte (`1h`) payload `{ userId, role }`
- Middleware `auth` (JWT) et `authorize(role)`
- Contrôle de propriété : un `USER` ne peut commander que ses nœuds (sinon `403`)
- Journal d'audit (`audit_logs`) pour les actions sensibles
- `.env` hors Git (`.gitignore`)

---

## 10. Binôme

- Membre 1 : Ferdaous
- Membre 2 : Mariam
```

Sauvegarde (`Ctrl + S`), puis commit + push :

```bash
cd ~/Smart-Air-Quality-Monitoring
git add README.md
git commit -m "docs(readme): README complet (installation, env, MQTT, API, structure, sécurité)"
git push origin main
```

