# Documentation de la base de données — Smart Air Quality Monitoring

**Projet :** Smart Air Quality Monitoring — Sujet 14  
**Équipe :** B  
**Binôme :** ferdaous-maryam

## 1. Présentation

Le projet utilise **MongoDB** comme système de gestion de base de données NoSQL.

La base de données permet de stocker les informations relatives aux utilisateurs, aux nœuds ESP32, aux mesures de qualité de l'air, aux alertes et aux opérations effectuées dans l'application.

Nom de la base de données :

```text
smart_air
```

## 2. Collections principales

La base de données contient les collections suivantes :

| Collection | Rôle |
|---|---|
| `users` | Stockage des comptes utilisateurs et de leurs rôles. |
| `zones_sensors` | Informations sur les nœuds et les zones surveillées. |
| `measurements` | Historique des mesures de qualité de l'air. |
| `alerts` | Stockage des alertes générées par le système. |
| `audit_logs` | Historique des actions importantes effectuées dans l'application. |

## 3. Description des collections

### 3.1. Collection `users`

Contient les informations des utilisateurs inscrits dans l'application.

Principales informations :
- Identifiant de l'utilisateur.
- Nom.
- Adresse e-mail.
- Mot de passe hashé.
- Rôle (`ADMIN` ou `USER`).

Les mots de passe sont protégés à l'aide de bcrypt.

### 3.2. Collection `zones_sensors`

Contient les informations relatives aux nœuds de surveillance.

Principales informations :
- `deviceId` : identifiant du nœud.
- `name` : nom du nœud.
- `zone` : zone surveillée.
- Seuils de qualité de l'air.
- `ledState` : état de la LED.
- `lastIndex` : dernier indice de qualité connu.
- `status` : état de connexion.
- `owner` : utilisateur propriétaire du nœud.
- `lastSeenAt` : dernière activité connue.

### 3.3. Collection `measurements`

Stocke l'historique des mesures reçues par le backend.

Les informations principales comprennent :
- `deviceId`
- `zone`
- `timestamp`
- `source`
- `temperature`
- `humidity`
- `pm25`
- `co2`
- `indexLevel`

Le champ `source` permet de distinguer les données issues de la simulation de celles provenant du matériel réel.

Pour le capteur MQ-135, la valeur brute `mq135Raw` ne doit pas être interprétée directement comme une concentration PM2.5 ou CO2.

### 3.4. Collection `alerts`

Stocke les alertes liées au fonctionnement du système.

Types d'alertes :
- `OFFLINE` : nœud déconnecté.
- `AIR_QUALITY` : qualité de l'air dégradée.
- `VENTILATION_NEEDED` : besoin de ventilation.

Les informations comprennent notamment le nœud concerné, la zone, le type d'alerte, sa sévérité, son message et son état de traitement.

### 3.5. Collection `audit_logs`

Permet de conserver une trace des actions importantes effectuées dans l'application.

Les informations enregistrées comprennent :
- `userId` : utilisateur concerné.
- `action` : action effectuée.
- `target` : élément concerné.
- `details` : informations complémentaires.
- `timestamp` : date de l'action.
- `ip` : adresse IP associée à l'opération, lorsqu'elle est disponible.

## 4. Relations logiques entre les collections

MongoDB étant une base NoSQL, les collections ne reposent pas nécessairement sur des relations par clés étrangères comme dans une base relationnelle.

Les liens logiques du projet sont notamment :
- Un utilisateur peut être propriétaire de plusieurs nœuds.
- Un nœud peut générer plusieurs mesures.
- Un nœud peut être associé à plusieurs alertes.
- Les actions des utilisateurs peuvent être enregistrées dans les journaux d'audit.

Les identifiants permettent de relier les informations entre les collections.

## 5. Exploitation des données

Les données stockées permettent à l'application de :

- Afficher les dernières mesures reçues.
- Consulter l'historique des mesures.
- Calculer le classement des zones.
- Présenter la distribution des niveaux de qualité de l'air.
- Afficher les alertes.
- Suivre l'état des nœuds.
- Consulter les opérations enregistrées dans le journal d'audit.

Des opérations d'agrégation MongoDB, notamment `$match`, `$group`, `$sort` et `$bucket`, sont utilisées pour traiter et analyser les données.

## 6. Indexation

Des index sont utilisés pour améliorer les recherches et les consultations fréquentes.

Les index concernent principalement :
- Les identifiants des nœuds.
- Les dates des mesures.
- Les zones.
- Les propriétaires des nœuds.
- Les dates et états des alertes.
- Les utilisateurs et actions du journal d'audit.

Pour consulter la liste détaillée des index et leur utilité, voir :

`database/collections-et-index.md`

## 7. Initialisation de la base de données

Le projet contient un script d'initialisation :

```text
database/seed.js
```

Ce script permet de préparer les données de démonstration, notamment un compte administrateur et des nœuds de surveillance.

L'exécution du script nécessite une connexion MongoDB correctement configurée dans le backend.

## 8. Conclusion

La base MongoDB centralise les données nécessaires au fonctionnement de Smart Air Quality Monitoring. Elle permet de conserver l'historique des mesures, de gérer les équipements et les utilisateurs, et de suivre les alertes et les actions effectuées dans l'application.