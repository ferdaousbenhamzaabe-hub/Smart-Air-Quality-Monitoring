# Frontend — Smart Air Quality Monitoring

Application frontend du projet **Smart Air Quality Monitoring — Sujet 14, Équipe B**.

Cette interface permet de consulter la qualité de l'air par zone, de suivre les mesures des capteurs et de gérer les fonctionnalités selon le rôle de l'utilisateur connecté.

## 1. Technologies utilisées

- **React** : création de l'interface utilisateur.
- **Vite** : environnement de développement et outil de build.
- **React Router** : navigation entre les pages.
- **Axios** : communication avec le backend REST.
- **Lucide React** : icônes.
- **Recharts** : visualisation des données sous forme de graphiques.

## 2. Fonctionnalités

### Utilisateur (USER)

- Connexion à l'application.
- Consultation du tableau de bord.
- Consultation des nœuds et de leurs mesures.
- Consultation du classement des zones.
- Consultation des alertes.
- Consultation des détails d'un nœud.
- Envoi de commandes autorisées aux nœuds.

### Administrateur (ADMIN)

En plus des fonctionnalités utilisateur :

- Gestion des utilisateurs.
- Gestion des nœuds.
- Consultation du journal d'audit.

## 3. Installation

Depuis le dossier du projet :

```bash
cd frontend
npm install
```

## 4. Configuration de l'API

Créer ou vérifier le fichier `.env` dans le dossier `frontend/`.

```env
VITE_API_URL=http://localhost:5000/api
```

Cette variable définit l'adresse de l'API backend utilisée par Axios.

Si le backend utilise une autre adresse ou un autre port, adapter cette valeur.

## 5. Lancement en développement

```bash
npm run dev
```

Vite démarre le serveur de développement et affiche l'adresse locale dans le terminal, généralement :

```text
http://localhost:5173
```

Le backend doit également être démarré pour utiliser les fonctionnalités nécessitant les données de l'API.

## 6. Compilation pour la production

Pour générer la version de production :

```bash
npm run build
```

Pour prévisualiser le résultat du build :

```bash
npm run preview
```

## 7. Structure du frontend

```text
frontend/
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── Navbar.jsx
│   │   └── Sidebar.jsx
│   ├── contexts/
│   │   └── AuthContext.jsx
│   ├── pages/
│   │   ├── admin/
│   │   │   ├── Audit.jsx
│   │   │   ├── NodesManagement.jsx
│   │   │   └── UsersManagement.jsx
│   │   ├── Alerts.jsx
│   │   ├── Login.jsx
│   │   ├── NodeDetails.jsx
│   │   ├── Nodes.jsx
│   │   └── ZonesRanking.jsx
│   ├── services/
│   │   └── api.js
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── .env
├── package.json
└── vite.config.js
```

## 8. Communication avec le backend

Le frontend communique avec le backend à travers les routes REST.

Le fichier `src/services/api.js` centralise la configuration Axios et l'ajout du token JWT aux requêtes authentifiées.

Le contexte `AuthContext.jsx` gère l'état d'authentification de l'utilisateur.

Les pages sont organisées selon leurs fonctionnalités, avec un dossier `admin/` réservé aux interfaces d'administration.

## 9. Remarque

Le frontend dépend du backend pour l'authentification, les mesures, les nœuds, les alertes et les données du classement.

Pour utiliser l'application complètement, le backend et la base de données MongoDB doivent être configurés et opérationnels.