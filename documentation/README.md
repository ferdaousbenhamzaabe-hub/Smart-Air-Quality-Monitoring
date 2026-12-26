# Documentation — Smart Air Quality Monitoring

## 1. Présentation

Ce dossier regroupe les ressources documentaires du projet **Smart Air Quality Monitoring — Sujet 14, Équipe B**.

Il contient les diagrammes de conception du système ainsi qu'une collection Postman permettant de tester les différentes routes REST du backend.

## 2. Structure du dossier

```text
documentation/
├── README.md
├── smart-air.postman_collection.json
└── diagrammes/
    ├── architecture-generale.png
    ├── diagramme-classes.png
    ├── schema-collections-index.png
    ├── sequence-commande.png
    ├── sequence-mesure.png
    └── use-case.png
```

## 3. Diagrammes

Le sous-dossier `diagrammes/` contient les représentations visuelles du système.

| Fichier | Description |
|---|---|
| `architecture-generale.png` | Présente l'architecture globale et les interactions entre les composants. |
| `diagramme-classes.png` | Présente les principales classes et leurs relations. |
| `schema-collections-index.png` | Représente les collections et les index de la base de données. |
| `sequence-commande.png` | Illustre le déroulement d'une commande envoyée à un actionneur. |
| `sequence-mesure.png` | Illustre le parcours d'une mesure depuis sa collecte jusqu'à son traitement. |
| `use-case.png` | Présente les acteurs et les principales fonctionnalités du système. |

## 4. Collection Postman

Le fichier `smart-air.postman_collection.json` contient les requêtes permettant de tester l'API REST du backend.

### Importation

1. Ouvrir Postman.
2. Cliquer sur **Import**.
3. Sélectionner le fichier `smart-air.postman_collection.json`.
4. Ouvrir la collection importée.
5. Configurer les variables et les données nécessaires aux requêtes.

### Organisation des requêtes

La collection contient les groupes suivants :

| Groupe | Fonctionnalités testées |
|---|---|
| Health | Vérification de l'état du serveur. |
| Auth | Inscription et connexion des utilisateurs. |
| Nodes | Consultation, création et commande des nœuds. |
| Measurements | Historique et dernières mesures des capteurs. |
| Zones | Classement, distribution et résumé des zones. |
| Alerts | Consultation et acquittement des alertes. |
| Audit | Consultation des journaux d'audit. |

### Méthodes HTTP utilisées

Les requêtes utilisent les méthodes HTTP suivantes :

- `GET` : consultation des données.
- `POST` : création de ressources et envoi de commandes.
- `PUT` : modification ou acquittement d'une alerte.

Certaines requêtes permettent également de vérifier le contrôle d'accès, notamment les réponses `401 Unauthorized` et `403 Forbidden`.

## 5. Technologies et outils

- **Postman** : test des routes REST.
- **PNG** : format des diagrammes.
- **Markdown** : rédaction de la documentation.

## 6. Équipe du projet

**Maryam Laftit et Ferdaous Benhamza**

Projet : Smart Air Quality Monitoring — Sujet 14, Équipe B.