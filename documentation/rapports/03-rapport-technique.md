

# Rapport technique
## Smart Air Quality Monitoring — Sujet 14

**Équipe : Maryam Laftit et Ferdaous Benhamza**  
**Équipe pédagogique : B**

## 1. Introduction

Ce rapport présente les aspects techniques du projet Smart Air Quality Monitoring. Il décrit les technologies utilisées, l'organisation des composants, les mécanismes de communication et les moyens de validation du système.

## 2. Environnement technique

Les principales technologies utilisées sont :

| Composant | Technologie |
|---|---|
| Microcontrôleur | ESP32 |
| Capteur de qualité de l'air | MQ-135 |
| Communication IoT | MQTT |
| Broker MQTT | EMQX |
| Backend | Node.js et Express.js |
| Base de données | MongoDB |
| Frontend | React et Vite |
| Communication frontend/backend | API REST |
| Authentification | JWT |
| Tests API | Postman |
| Langage frontend | JavaScript |
| Langage ESP32 | C++ (Arduino) |

## 3. Réalisation du système ESP32

La partie matérielle repose sur un microcontrôleur ESP32 connecté au capteur de qualité de l'air et à un actionneur LED.

L'ESP32 assure la collecte des données et leur transmission à travers MQTT.

Le système peut également recevoir des commandes destinées à contrôler l'actionneur.

Une source simulée est également disponible côté backend pour tester le traitement des données sans utiliser exclusivement le dispositif physique.

## 4. Réalisation du backend

Le backend utilise Node.js et Express.js.

Il fournit une API REST organisée autour de plusieurs ressources :

- Authentification et gestion des utilisateurs.
- Gestion des nœuds.
- Collecte et consultation des mesures.
- Classement des zones.
- Gestion des alertes.
- Consultation des journaux d'audit.

Le serveur communique avec MongoDB pour stocker et récupérer les informations.

Il intègre également un service MQTT pour gérer les échanges avec les dispositifs IoT.

## 5. Communication MQTT

MQTT assure la communication entre les dispositifs et le backend.

Le préfixe utilisé pour les échanges de l'équipe est :

`kit-esp32/14/`

Les échanges concernent principalement :

- La réception des mesures.
- L'envoi des commandes.
- Le suivi de l'état des dispositifs.
- La transmission des alertes.

Cette communication permet de séparer la collecte des données de leur traitement et de leur visualisation.

## 6. Réalisation du frontend

L'interface utilisateur est développée avec React et Vite.

Elle communique avec le backend à l'aide de requêtes HTTP via Axios.

Les principales fonctionnalités disponibles comprennent :

- Authentification.
- Tableau de bord.
- Consultation des nœuds.
- Consultation des détails d'un nœud.
- Classement des zones.
- Consultation des alertes.
- Gestion administrative des utilisateurs et des nœuds.
- Consultation des journaux d'audit.

L'accès aux fonctionnalités est organisé selon les rôles USER et ADMIN.

## 7. Sécurité

Plusieurs mécanismes sont utilisés pour protéger l'application :

- Hachage des mots de passe avec bcryptjs.
- Authentification par JWT.
- Protection des routes sensibles.
- Vérification des rôles et des permissions.
- Enregistrement des opérations dans les journaux d'audit.

## 8. Tests et validation

La validation du système s'appuie sur plusieurs moyens :

### 8.1. Tests API avec Postman

La collection Postman permet de tester les principales routes de l'API :

- Vérification de l'état du serveur.
- Inscription et connexion.
- Consultation et création des nœuds.
- Consultation des mesures.
- Classement des zones.
- Consultation et acquittement des alertes.
- Consultation des journaux d'audit.

### 8.2. Tests de sécurité

Les tests vérifient notamment :

- Le refus d'accès sans authentification (HTTP 401).
- Le refus d'accès lorsqu'un utilisateur ne possède pas les autorisations nécessaires (HTTP 403).

### 8.3. Tests de communication et de simulation

Le service MQTT et le simulateur permettent de vérifier le traitement et la transmission des données.

Les captures d'écran des tests sont regroupées dans :

`documentation/rapports/captures/`

## 9. Captures d'écran

Les preuves visuelles des tests et du fonctionnement technique sont organisées dans le dossier `captures/`.

Elles comprennent notamment :

- Les tests de sécurité HTTP 401 et 403.
- Les résultats des tests Postman.
- Les mesures enregistrées dans MongoDB.
- L'exécution du simulateur et du service MQTT.

## 10. Difficultés rencontrées

Le développement d'un système IoT intégré nécessite de coordonner plusieurs composants indépendants.

Les principales difficultés concernent :

- La configuration de l'environnement de développement.
- La communication entre ESP32 et backend.
- L'intégration du protocole MQTT.
- La connexion entre frontend et backend.
- La gestion de l'authentification et des autorisations.
- La validation des échanges et des données.

## 11. Conclusion

Le projet Smart Air Quality Monitoring met en œuvre plusieurs technologies complémentaires pour réaliser une solution de surveillance de la qualité de l'air.

L'intégration de l'ESP32, de MQTT, du backend, de MongoDB et du frontend permet de proposer une architecture complète pour la collecte, le traitement et la visualisation des données.

