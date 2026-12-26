# Smart Air Quality Monitoring — Sujet 14

**Équipe B – Binôme : Maryam Laftit et Ferdaous Benhamza**
## 1. Présentation du projet

Smart Air Quality Monitoring est un système intelligent de surveillance de la qualité de l'air par zones. Il permet de collecter, traiter et visualiser les mesures environnementales en temps réel.

Le système propose les fonctionnalités suivantes :

- Collecte des mesures environnementales via MQTT.
- Surveillance de la température et de l'humidité.
- Suivi des indicateurs de qualité de l'air (PM2.5, CO2 en mode simulé et données du MQ-135 en mode réel).
- Classification de la qualité de l'air : **bon / moyen / mauvais**.
- Classement des zones selon leur qualité de l'air.
- Génération d'alertes en cas de mauvaise qualité de l'air ou de déconnexion d'un nœud.
- Pilotage à distance des LED d'alerte.
- Authentification sécurisée avec JWT et bcrypt.
- Gestion des rôles ADMIN et USER.
- Journalisation des actions sensibles.
- Deux modes de fonctionnement : `simulated` et `real`.

## 2. Technologies utilisées

| Partie | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Base de données | MongoDB Atlas |
| Communication | MQTT, EMQX |
| Authentification | JWT, bcrypt |
| Matériel | ESP32, MQ-135, DHT22, LED, buzzer |
| Tests API | Postman |
| Versionnement | Git, GitHub |

## 3. Architecture du système

Le projet est organisé en quatre parties principales :

- **Frontend :** interface utilisateur permettant de consulter les mesures, les alertes, les nœuds et le classement des zones.
- **Backend :** API REST assurant le traitement des données, l'authentification, la gestion des utilisateurs et la communication MQTT.
- **Database :** stockage des utilisateurs, des mesures, des nœuds, des alertes et des journaux d'audit dans MongoDB.
- **ESP32 :** dispositif physique chargé de récupérer les données des capteurs et de commander les indicateurs lumineux.

### Communication générale

1. Les capteurs transmettent les mesures à l'ESP32.
2. L'ESP32 publie les données sur le broker MQTT.
3. Le backend reçoit et traite les messages MQTT.
4. Les données sont enregistrées dans MongoDB.
5. Le frontend récupère les informations depuis l'API REST.
6. L'utilisateur consulte les résultats et peut envoyer des commandes aux nœuds.

## 4. Prérequis

Avant de commencer, installer :

- Node.js 18 ou supérieur.
- npm.
- MongoDB Atlas ou MongoDB local.
- Git.
- Un broker MQTT (EMQX).
- Arduino IDE pour le dispositif ESP32.

## 5. Installation du projet

Cloner le dépôt GitHub :

```bash
git clone <URL_DU_DEPOT>
cd Smart-Air-Quality-Monitoring
```

### Installation du Backend

```bash
cd backend
npm install
```

Créer le fichier d'environnement :

```bash
cp .env.example .env
```

Sous Windows PowerShell, si nécessaire :

```powershell
Copy-Item .env.example .env
```

Configurer les variables d'environnement dans `backend/.env`.

### Installation du Frontend

```bash
cd frontend
npm install
```

## 6. Configuration de l'environnement

Le backend utilise les variables suivantes dans `backend/.env` :

| Variable | Description |
|---|---|
| `MONGODB_URI` | Adresse de connexion MongoDB |
| `JWT_SECRET` | Clé secrète de signature JWT |
| `JWT_EXPIRES_IN` | Durée de validité du token |
| `PORT` | Port du serveur backend |
| `MQTT_URL` | Adresse du broker MQTT |
| `MQTT_TEAM_LEVEL` | Niveau de l'équipe |
| `MQTT_TEAM` | Identifiant de l'équipe |
| `ADMIN_EMAIL` | Adresse email du compte administrateur |
| `ADMIN_PASSWORD` | Mot de passe administrateur |
| `ADMIN_NAME` | Nom de l'administrateur |

**Important :** ne jamais partager ni pousser le fichier `.env` sur GitHub.

## 7. Lancement du projet

### Backend

Depuis le dossier `backend` :

```bash
npm start
```

Le serveur API utilise le port `5000` par défaut.

### Simulateur MQTT

Depuis le dossier `backend` :

```bash
npm run simulate
```

Le simulateur permet de tester le système sans disposer du matériel physique.

### Frontend

Depuis le dossier `frontend` :

```bash
npm run dev
```

L'interface est accessible à l'adresse affichée par Vite, généralement :

```text
http://localhost:5173
```

## 8. Communication MQTT

Le projet utilise le broker public EMQX :

- Broker : `broker.emqx.io`
- Port TCP : `1883`
- Port TLS : `8883`
- WebSocket : `8083`
- WSS : `8084`

### Topics MQTT

Préfixe de l'équipe :

`kit-esp32/14/B/ferdaous-mariam/`

| Topic | Description |
|---|---|
| `telemetry` | Transmission des mesures environnementales |
| `command` | Commandes de pilotage des LED |
| `status` | État de connexion des nœuds |
| `alerts` | Notifications liées à la qualité de l'air |

### Modes de fonctionnement

- `simulated` : les données sont générées par le simulateur logiciel.
- `real` : les données proviennent du dispositif ESP32 et de ses capteurs.

## 9. API REST

Les principales routes de l'application sont :

| Méthode | Endpoint | Accès |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/nodes` | ADMIN / USER |
| POST | `/api/nodes` | ADMIN |
| PUT | `/api/nodes/:id` | ADMIN |
| DELETE | `/api/nodes/:id` | ADMIN |
| GET | `/api/measurements` | ADMIN / USER |
| GET | `/api/measurements/latest` | ADMIN / USER |
| GET | `/api/zones/ranking` | ADMIN / USER |
| GET | `/api/zones/distribution` | ADMIN / USER |
| GET | `/api/zones/summary` | ADMIN / USER |
| GET | `/api/alerts` | ADMIN / USER |
| PUT | `/api/alerts/:id/ack` | ADMIN |
| GET | `/api/audit` | ADMIN |

Les routes protégées nécessitent un token JWT dans l'en-tête :

```text
Authorization: Bearer <JWT>
```

La collection Postman est disponible dans :

`documentation/smart-air.postman_collection.json`

## 10. Structure du projet

```text
Smart-Air-Quality-Monitoring/
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   ├── server.js
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       └── services/
├── database/
│   ├── collections-et-index.md
│   ├── documentation.md
│   └── seed.js
├── documentation/
│   ├── diagrammes/
│   └── smart-air.postman_collection.json
├── esp32/
│   ├── README.md
│   ├── README_TESTS.md
│   └── src/
│       └── main.ino
└── frontend/
    ├── public/
    ├── src/
    │   ├── assets/
    │   ├── components/
    │   ├── contexts/
    │   ├── pages/
    │   │   └── admin/
    │   └── services/
    ├── .gitignore
    ├── index.html
    ├── package.json
    └── vite.config.js
```

## 11. Sécurité

Le système intègre plusieurs mécanismes de sécurité :

- Hachage des mots de passe avec bcrypt.
- Authentification par JWT.
- Gestion des rôles ADMIN et USER.
- Protection des routes avec middleware d'authentification.
- Vérification des droits d'accès aux nœuds.
- Journalisation des actions sensibles.
- Protection des variables d'environnement.

## 12. Documentation

Les documents complémentaires sont organisés dans les dossiers suivants :

- `documentation/diagrammes/` : diagrammes UML et architecture du système.
- `documentation/rapports/` : rapports fonctionnel, conceptuel et technique.
- `documentation/photos-prototype/` : photographies du prototype.
- `database/` : documentation de la base MongoDB et des index.
- `esp32/` : documentation du dispositif et des tests matériels.

## 13. Équipe du projet

**Équipe B — Sujet 14**

- Ferdaous Benhamza abe
- Maryam Laftit

**Projet : Smart Air Quality Monitoring**