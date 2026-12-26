# Backend — Smart Air Quality Monitoring

## 1. Présentation

Le backend de **Smart Air Quality Monitoring — Sujet 14** assure la communication entre les capteurs, la base de données et l'application frontend.

Il permet de gérer les utilisateurs, les nœuds ESP32, les mesures de qualité de l'air, les zones, les alertes et les journaux d'audit.

**Équipe B — Binôme : Maryam Laftit et Ferdaous Benhamza**

## 2. Technologies utilisées

- Node.js : environnement d'exécution JavaScript.
- Express.js : création de l'API REST.
- MongoDB : base de données NoSQL.
- Mongoose : gestion des modèles et des données MongoDB.
- MQTT : communication avec les dispositifs IoT.
- Socket.IO : communication en temps réel.
- JWT : authentification et gestion des sessions.
- bcryptjs : hachage des mots de passe.

## 3. Architecture du backend

```text
backend/
├── src/
│   ├── config/
│   │   ├── db.js
│   │   └── env.js
│   ├── controllers/
│   │   ├── alert.controller.js
│   │   ├── audit.controller.js
│   │   ├── auth.controller.js
│   │   ├── measurement.controller.js
│   │   ├── node.controller.js
│   │   ├── user.controller.js
│   │   └── zone.controller.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── Alert.js
│   │   ├── AuditLog.js
│   │   ├── Measurement.js
│   │   ├── User.js
│   │   └── ZoneSensor.js
│   ├── routes/
│   │   ├── alert.routes.js
│   │   ├── audit.routes.js
│   │   ├── auth.routes.js
│   │   ├── measurement.routes.js
│   │   ├── node.routes.js
│   │   ├── user.routes.js
│   │   └── zone.routes.js
│   └── services/
│       ├── auth.service.js
│       ├── mqtt.service.js
│       └── simulator.js
├── .env.example
├── package.json
├── package-lock.json
├── server.js
└── README.md
```

## 4. Organisation des dossiers

| Dossier | Description |
|---|---|
| `config/` | Configuration de MongoDB et des variables d'environnement. |
| `controllers/` | Traitement des requêtes et logique métier. |
| `middleware/` | Vérification de l'authentification et des autorisations. |
| `models/` | Modèles de données MongoDB. |
| `routes/` | Définition des routes de l'API REST. |
| `services/` | Services MQTT, authentification et simulation. |

## 5. Installation

Depuis le dossier `backend`, installer les dépendances :

```bash
npm install
```

## 6. Configuration

Créer un fichier `.env` à partir de `.env.example` :

```bash
cp .env.example .env
```

Sous Windows PowerShell, utiliser :

```powershell
Copy-Item .env.example .env
```

Configurer les variables suivantes dans `.env` :

| Variable | Description |
|---|---|
| `MONGODB_URI` | URI de connexion à MongoDB. |
| `JWT_SECRET` | Clé secrète utilisée pour signer les tokens JWT. |
| `JWT_EXPIRES_IN` | Durée de validité du token JWT. |
| `PORT` | Port du serveur backend. |
| `MQTT_URL` | Adresse du broker MQTT. |
| `MQTT_TEAM_LEVEL` | Niveau de l'équipe. |
| `MQTT_TEAM` | Identifiant de l'équipe MQTT. |
| `ADMIN_EMAIL` | Adresse email du compte administrateur initial. |
| `ADMIN_PASSWORD` | Mot de passe du compte administrateur initial. |
| `ADMIN_NAME` | Nom du compte administrateur initial. |

**Important :** le fichier `.env` contient des informations sensibles et ne doit jamais être envoyé sur GitHub. Utiliser uniquement `.env.example` pour documenter les variables.

## 7. Démarrage du serveur

Depuis le dossier `backend` :

```bash
npm start
```

Le serveur utilise le port configuré dans `PORT`, avec `5000` comme valeur documentée dans `.env.example`.

Vérifier son fonctionnement avec :

```text
http://localhost:5000/api/health
```

La réponse attendue contient le statut `ok` et le nom du service `smart-air-backend`.

## 8. Simulation

Pour lancer le service de simulation :

```bash
npm run simulate
```

Ce script exécute `src/services/simulator.js`.

## 9. Routes principales de l'API

| Préfixe | Fonction |
|---|---|
| `/api/auth` | Inscription et connexion. |
| `/api/users` | Gestion des utilisateurs. |
| `/api/nodes` | Gestion des nœuds. |
| `/api/measurements` | Gestion des mesures. |
| `/api/zones` | Gestion des zones et classement. |
| `/api/alerts` | Gestion des alertes. |
| `/api/audit` | Consultation des journaux d'audit. |

## 10. Fonctionnement général

1. Les capteurs ESP32 transmettent leurs données via MQTT.
2. Le service MQTT reçoit et traite les messages.
3. Les données sont enregistrées dans MongoDB.
4. L'API REST permet au frontend de consulter les informations.
5. Le système d'authentification protège les routes selon les rôles des utilisateurs.
6. Le simulateur permet de générer des données de test.

## 11. Sécurité

- Les mots de passe sont protégés avec bcryptjs.
- Les tokens JWT assurent l'authentification.
- Les routes protégées vérifient les autorisations des utilisateurs.
- Les informations sensibles sont conservées dans `.env`.

---

**Projet :** Smart Air Quality Monitoring — Sujet 14  
**Équipe :** B  
**Binôme :** Maryam Laftit et Ferdaous Benhamza