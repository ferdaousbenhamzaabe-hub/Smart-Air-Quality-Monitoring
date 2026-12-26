

# Rapport conceptuel
## Smart Air Quality Monitoring — Sujet 14

**Équipe : Maryam Laftit et Ferdaous Benhamza**  
**Équipe pédagogique : B**

## 1. Introduction

Ce rapport présente la conception conceptuelle du système Smart Air Quality Monitoring. Il décrit l'architecture générale, les différents composants, les échanges de données et l'organisation des informations.

## 2. Architecture générale

Le système repose sur une architecture composée de quatre parties principales :

1. **Partie matérielle (ESP32) :** assure la collecte des données provenant des capteurs.
2. **Communication MQTT :** permet l'échange des mesures et des commandes entre les composants.
3. **Backend :** traite les données, applique les règles métier et communique avec la base de données.
4. **Frontend :** permet aux utilisateurs de consulter les informations et d'interagir avec le système.

La solution prend également en charge un simulateur permettant de générer des données sans dépendre uniquement du dispositif physique.

## 3. Architecture de communication

La communication entre les composants utilise le protocole MQTT.

Les échanges sont organisés autour du préfixe :

`kit-esp32/14/`

Les principaux types de messages sont :

- **Telemetry :** transmission des mesures des capteurs.
- **Command :** transmission des commandes destinées à l'actionneur.
- **Status :** communication de l'état du dispositif.
- **Alerts :** transmission des informations relatives aux alertes.

Le backend assure la communication avec le broker MQTT et le traitement des messages reçus.

## 4. Conception du backend

Le backend est développé avec Node.js et Express.js.

Il est organisé en plusieurs couches :

- **Config :** configuration de l'application et connexion à la base de données.
- **Controllers :** traitement des requêtes HTTP.
- **Models :** représentation des données stockées.
- **Routes :** définition des points d'accès de l'API.
- **Middleware :** gestion de l'authentification et des autorisations.
- **Services :** gestion des opérations métier, de MQTT et de la simulation.

Cette organisation facilite la séparation des responsabilités et la maintenance du projet.

## 5. Conception de la base de données

La base de données utilise MongoDB.

Les principaux modèles du projet sont :

| Modèle | Rôle |
|---|---|
| User | Informations des utilisateurs et gestion des rôles. |
| Measurement | Stockage des mesures collectées. |
| ZoneSensor | Informations relatives aux zones et aux dispositifs de mesure. |
| Alert | Gestion des alertes générées. |
| AuditLog | Enregistrement des opérations et événements d'audit. |

Les collections et les index sont présentés plus en détail dans le dossier `database/`.

## 6. Authentification et autorisation

Le système distingue deux rôles :

- **USER :** accès aux fonctionnalités destinées aux utilisateurs.
- **ADMIN :** accès aux fonctionnalités d'administration.

L'authentification repose sur les mécanismes suivants :

- Hachage des mots de passe.
- Utilisation de JSON Web Token (JWT).
- Vérification du token pour protéger les routes.
- Contrôle du rôle pour limiter l'accès aux fonctionnalités.

## 7. Conception du frontend

Le frontend est développé avec React et Vite.

Il communique avec le backend à travers une API REST.

Les principales interfaces sont :

- Connexion.
- Tableau de bord.
- Liste des nœuds.
- Détails d'un nœud.
- Classement des zones.
- Alertes.
- Gestion des utilisateurs.
- Gestion des nœuds.
- Journal d'audit.

L'affichage des fonctionnalités dépend du rôle de l'utilisateur connecté.

## 8. Diagrammes de conception

Les diagrammes UML et les schémas du projet sont disponibles dans `documentation/diagrammes/`.

Ils comprennent :

- Architecture générale.
- Diagramme de classes.
- Schéma des collections et index.
- Diagramme de cas d'utilisation.
- Diagramme de séquence de mesure.
- Diagramme de séquence de commande.

Les fichiers PNG permettent de visualiser les diagrammes, tandis que les fichiers PlantUML permettent de consulter leurs sources.

## 9. Conclusion

La conception du système repose sur une architecture modulaire associant IoT, communication MQTT, backend, base de données et frontend. Cette organisation permet de séparer les différentes responsabilités et de faciliter l'évolution de la solution.

