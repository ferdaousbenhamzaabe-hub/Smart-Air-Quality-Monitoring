# Smart Air Quality Monitoring â€” Sujet 14

**Ã‰quipe B â€” BinÃ´me : ferdaous-mariam**

SystÃ¨me de surveillance de la qualitÃ© de l'air par zones avec :
- mesures MQTT (PM2.5, CO2, tempÃ©rature, humiditÃ©) en temps rÃ©el
- indice pÃ©dagogique **bon / moyen / mauvais**
- classement des zones + recommandations d'aÃ©ration
- alertes qualitÃ© de l'air et hors ligne (LWT)
- pilotage d'une LED d'alerte Ã  distance
- backend REST sÃ©curisÃ© (JWT + bcrypt + rÃ´les `ADMIN`/`USER`)
- journal d'audit
- mode `simulated` (sans matÃ©riel) et `real` (ESP32 + capteurs)

---

## 1. PrÃ©requis

- **Node.js 18+**
- **MongoDB Atlas** (cluster M0 gratuit) â€” ou MongoDB local
- **Git**
- Compte **EMQX public** (`broker.emqx.io`) â€” aucun login nÃ©cessaire
- *(optionnel pour la dÃ©mo matÃ©rielle)* ESP32 DevKit + LED + capteurs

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
# Ã©diter .env avec tes vraies valeurs (MONGODB_URI, JWT_SECRET, etc.)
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
| `MONGODB_URI` | ChaÃ®ne de connexion MongoDB Atlas | `mongodb+srv://user:pass@air-quality.xxxxx.mongodb.net/smart_air?retryWrites=true&w=majority` |
| `JWT_SECRET` | Secret de signature JWT | `change_me_avec_un_secret_long_et_aleatoire` |
| `JWT_EXPIRES_IN` | DurÃ©e de validitÃ© du JWT | `1h` |
| `PORT` | Port du serveur Express | `5000` |
| `MQTT_URL` | Broker MQTT (EMQX public) | `mqtt://broker.emqx.io:1883` |
| `MQTT_TEAM_LEVEL` | Niveau Ã©quipe (prÃ©fixe obligatoire) | `B` |
| `MQTT_TEAM` | Nom de l'Ã©quipe | `ferdaous-mariam` |
| `ADMIN_EMAIL` | Email du compte ADMIN (seed) | `admin@smartair.local` |
| `ADMIN_PASSWORD` | Mot de passe ADMIN (seed) | `Admin123!` |
| `ADMIN_NAME` | Nom du compte ADMIN | `Admin SmartAir` |

âš ï¸ **Ne jamais commiter `backend/.env`** (il est ignorÃ© par `.gitignore`).

---

## 4. Broker MQTT (EMQX public)

- Broker : `broker.emqx.io`
- Port TCP : `1883` (dÃ©veloppement) Â· Port TLS : `8883`
- WebSocket : `8083` (`/mqtt`) Â· WSS : `8084` (`/mqtt`)
- Aucune authentification (broker public de dÃ©veloppement)

### Topics MQTT

PrÃ©fixe obligatoire : `kit-esp32/14/B/ferdaous-mariam/`

| Topic | RÃ´le |
|---|---|
| `kit-esp32/14/B/ferdaous-mariam/telemetry` | Mesures JSON (PM2.5, CO2, temp, humiditÃ©, indice, source, LED) |
| `kit-esp32/14/B/ferdaous-mariam/command` | Commandes LED/alerte (`GREEN`, `AMBER`, `RED`, `OFF`) |
| `kit-esp32/14/B/ferdaous-mariam/status` | Statut `online`/`offline` (LWT QoS 1 retain) |
| `kit-esp32/14/B/ferdaous-mariam/alerts` | Alertes qualitÃ© de l'air |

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
[DB] ConnectÃ© Ã  MongoDB Atlas
[API] Serveur dÃ©marrÃ© sur http://localhost:5000
[MQTT] Backend connectÃ© Ã  mqtt://broker.emqx.io:1883
[MQTT] AbonnÃ© Ã  telemetry/status/alerts
```

### Seed ADMIN + nÅ“uds de dÃ©monstration

```bash
node database/seed.js
```

CrÃ©e :
- ADMIN `admin@smartair.local` / `Admin123!` (modifiable via `.env`)
- 3 nÅ“uds : `air-node-01` (Zone A), `air-node-02` (Zone B), `air-node-03` (Zone C)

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

## 6. API REST (rÃ©sumÃ©)

Toutes les routes (sauf `/api/auth/*` et `/api/health`) exigent :
`Authorization: Bearer <JWT>`

| MÃ©thode | Route | RÃ´le |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/nodes` | ADMIN/USER |
| POST | `/api/nodes` | ADMIN |
| PUT | `/api/nodes/:id` | ADMIN |
| DELETE | `/api/nodes/:id` | ADMIN |
| POST | `/api/nodes/:id/command` | ADMIN/USER (propriÃ©taire) |
| GET | `/api/measurements` | ADMIN/USER (`?from=&to=&deviceId=&zone=&limit=`) |
| GET | `/api/measurements/latest` | ADMIN/USER (derniÃ¨re mesure par deviceId) |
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
â”œâ”€â”€ esp32/
â”‚   â”œâ”€â”€ src/main.ino
â”‚   â”œâ”€â”€ config/
â”‚   â””â”€â”€ README.md                # topics, JSON, LWT, mode simulation
â”œâ”€â”€ backend/
â”‚   â”œâ”€â”€ src/{config,models,controllers,routes,services,middleware,mqtt}/
â”‚   â”œâ”€â”€ server.js
â”‚   â”œâ”€â”€ .env.example
â”‚   â””â”€â”€ package.json
â”œâ”€â”€ frontend/
â”‚   â”œâ”€â”€ src/{components,pages,services,contexts}/
â”‚   â”œâ”€â”€ App.jsx
â”‚   â””â”€â”€ package.json
â”œâ”€â”€ database/
â”‚   â”œâ”€â”€ collections-et-index.md
â”‚   â”œâ”€â”€ seed.js
â”‚   â””â”€â”€ documentation.md
â”œâ”€â”€ documentation/
â”‚   â”œâ”€â”€ rapports/
â”‚   â”œâ”€â”€ diagrammes/              # 6 diagrammes PNG + sources PlantUML
â”‚   â”œâ”€â”€ photos-prototype/
â”‚   â””â”€â”€ smart-air.postman_collection.json
â””â”€â”€ README.md
```

---

## 8. RÃ¨gles mÃ©tier

### Indice pÃ©dagogique (`bon` / `moyen` / `mauvais`)

DÃ©fini par nÅ“ud selon ses seuils (`pm25GoodMax`, `pm25ModerateMax`, `co2GoodMax`, `co2ModerateMax`) :

- `bon` : PM2.5 â‰¤ `pm25GoodMax` ET CO2 â‰¤ `co2GoodMax`
- `moyen` : PM2.5 â‰¤ `pm25ModerateMax` ET CO2 â‰¤ `co2ModerateMax`
- `mauvais` : au-delÃ 

### LED associÃ©e
- `bon` â†’ `GREEN`
- `moyen` â†’ `AMBER`
- `mauvais` â†’ `RED`
- `OFF` â†’ commande manuelle

### Recommandations d'aÃ©ration
- QualitÃ© bonne : aucune action requise
- QualitÃ© moyenne : aÃ©ration ponctuelle 10 min
- QualitÃ© mauvaise : aÃ©ration renforcÃ©e immÃ©diate et vÃ©rification de la ventilation

---

## 9. SÃ©curitÃ©

- Mots de passe hashÃ©s avec **bcrypt** (`saltRounds = 10`)
- **JWT** avec expiration courte (`1h`) payload `{ userId, role }`
- Middleware `auth` (JWT) et `authorize(role)`
- ContrÃ´le de propriÃ©tÃ© : un `USER` ne peut commander que ses nÅ“uds (sinon `403`)
- Journal d'audit (`audit_logs`) pour les actions sensibles
- `.env` hors Git (`.gitignore`)

---

## 10. BinÃ´me

- Membre 1 : Ferdaous
- Membre 2 : Mariam
```

Sauvegarde (`Ctrl + S`), puis commit + push :

```bash
cd ~/Smart-Air-Quality-Monitoring
git add README.md
git commit -m "docs(readme): README complet (installation, env, MQTT, API, structure, sÃ©curitÃ©)"
git push origin main
```
