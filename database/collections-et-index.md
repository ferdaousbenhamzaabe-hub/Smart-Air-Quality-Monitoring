# Collections et index MongoDB — Smart Air Quality Monitoring

**Projet :** Smart Air Quality Monitoring — Sujet 14  
**Équipe :** B  
**Binôme :** Maryam Laftit et Ferdaous Benhamza

## 1. Présentation de la base de données

Le projet utilise MongoDB comme système de gestion de base de données NoSQL.

- **Nom de la base :** `smart_air`
- **Hébergement :** MongoDB Atlas (cluster M0) ou MongoDB local.
- **Type :** base de données documentaire.

Les collections permettent de gérer les utilisateurs, les nœuds, les mesures, les alertes et les journaux d'audit.

## 2. Collections utilisées

### 2.1. Collection `measurements`

Cette collection stocke l'historique des mesures de qualité de l'air.

Principaux champs :

| Champ | Description |
|---|---|
| `_id` | Identifiant du document MongoDB. |
| `deviceId` | Identifiant du nœud. |
| `zone` | Zone surveillée. |
| `timestamp` | Date et heure de la mesure. |
| `source` | Origine des données : `simulated` ou `real`. |
| `temperature` | Température. |
| `humidity` | Humidité. |
| `pm25` | Valeur PM2.5 du scénario de mesure. |
| `co2` | Valeur CO2 du scénario de mesure. |
| `indexLevel` | Niveau de qualité : `bon`, `moyen` ou `mauvais`. |

**Choix de conception :** les mesures sont stockées dans une collection MongoDB classique et non dans une collection Time Series. Ce choix facilite les opérations de consultation et reste adapté au volume de données du projet.

**Remarque :** les données simulées PM2.5 et CO2 doivent être distinguées des données physiques du MQ-135. La valeur brute `mq135Raw` ne représente pas directement une concentration en ppm.

### 2.2. Collection `zones_sensors`

Cette collection contient les informations des nœuds et des zones surveillées.

Principaux champs :

| Champ | Description |
|---|---|
| `deviceId` | Identifiant unique du nœud. |
| `name` | Nom du nœud. |
| `zone` | Zone surveillée. |
| `pm25GoodMax` | Seuil maximal PM2.5 pour le niveau bon. |
| `pm25ModerateMax` | Seuil maximal PM2.5 pour le niveau moyen. |
| `co2GoodMax` | Seuil maximal CO2 pour le niveau bon. |
| `co2ModerateMax` | Seuil maximal CO2 pour le niveau moyen. |
| `ledState` | État de la LED. |
| `lastIndex` | Dernier indice de qualité connu. |
| `status` | État de connexion du nœud. |
| `owner` | Propriétaire du nœud. |
| `lastSeenAt` | Date de dernière activité. |

### 2.3. Collection `alerts`

Cette collection conserve les alertes générées par le système.

Principaux champs :

| Champ | Description |
|---|---|
| `deviceId` | Nœud concerné. |
| `zone` | Zone concernée. |
| `type` | Type d'alerte. |
| `severity` | Niveau de gravité. |
| `message` | Description de l'alerte. |
| `timestamp` | Date de création. |
| `acknowledged` | Indique si l'alerte a été traitée. |
| `acknowledgedBy` | Utilisateur ayant traité l'alerte. |
| `acknowledgedAt` | Date de traitement. |

Types d'alertes utilisés :
- `OFFLINE`
- `AIR_QUALITY`
- `VENTILATION_NEEDED`

### 2.4. Collection `audit_logs`

Cette collection permet de conserver une trace des actions importantes effectuées dans l'application.

Principaux champs :

| Champ | Description |
|---|---|
| `userId` | Identifiant de l'utilisateur. |
| `action` | Action effectuée. |
| `target` | Élément concerné. |
| `details` | Informations complémentaires. |
| `timestamp` | Date de l'action. |
| `ip` | Adresse IP associée à l'action. |

### 2.5. Collection `users`

Cette collection contient les comptes des utilisateurs.

Elle permet notamment de gérer :
- Le nom de l'utilisateur.
- Son adresse e-mail.
- Son mot de passe hashé.
- Son rôle (`ADMIN` ou `USER`).

Les mots de passe sont protégés à l'aide de bcrypt.

## 3. Index MongoDB

Les index améliorent les performances des recherches et des consultations.

### 3.1. Index de `measurements`

| Index | Type | Utilité |
|---|---|---|
| `{ deviceId: 1, timestamp: -1 }` | Composé | Rechercher les mesures d'un nœud par date. |
| `{ zone: 1, timestamp: -1 }` | Composé | Consulter les mesures d'une zone par date. |
| `{ timestamp: -1 }` | Simple | Rechercher les mesures les plus récentes. |

### 3.2. Index de `zones_sensors`

| Index | Type | Utilité |
|---|---|---|
| `{ deviceId: 1 }` | Unique | Garantir l'unicité de l'identifiant du nœud. |
| `{ zone: 1 }` | Simple | Rechercher les nœuds par zone. |
| `{ owner: 1 }` | Simple | Rechercher les nœuds d'un utilisateur. |

### 3.3. Index de `alerts`

| Index | Type | Utilité |
|---|---|---|
| `{ deviceId: 1, timestamp: -1 }` | Composé | Consulter les alertes d'un nœud par date. |
| `{ acknowledged: 1, timestamp: -1 }` | Composé | Filtrer les alertes traitées ou non traitées. |
| `{ zone: 1, severity: 1 }` | Composé | Rechercher les alertes par zone et gravité. |

### 3.4. Index de `audit_logs`

| Index | Type | Utilité |
|---|---|---|
| `{ userId: 1, timestamp: -1 }` | Composé | Consulter les actions d'un utilisateur par date. |
| `{ action: 1, timestamp: -1 }` | Composé | Rechercher les actions par type et date. |

## 4. Agrégations MongoDB

Le projet utilise les pipelines d'agrégation MongoDB pour analyser les mesures.

Les principaux opérateurs utilisés sont :

- `$match` : filtrer les documents selon des critères.
- `$group` : regrouper les données et calculer des statistiques.
- `$sort` : trier les résultats.
- `$bucket` : répartir les valeurs dans des intervalles.

### Exemple 1 — Moyenne des mesures par zone

```javascript
[
  {
    $group: {
      _id: "$zone",
      moyennePM25: { $avg: "$pm25" },
      moyenneCO2: { $avg: "$co2" }
    }
  },
  {
    $sort: { moyennePM25: 1 }
  }
]
```

### Exemple 2 — Répartition des valeurs PM2.5

L'opérateur `$bucket` permet de répartir les mesures PM2.5 dans différentes plages afin de visualiser leur distribution.

### Exemple 3 — Répartition des niveaux de qualité

L'opérateur `$group` permet de compter le nombre de mesures pour chaque niveau (`bon`, `moyen`, `mauvais`) dans chaque zone.

## 5. Règles métier

L'indice pédagogique est calculé à partir des seuils configurés pour chaque nœud.

| Niveau | Condition |
|---|---|
| `bon` | PM2.5 inférieur ou égal au seuil bon ET CO2 inférieur ou égal au seuil bon. |
| `moyen` | Les deux valeurs restent dans leurs seuils modérés, sans satisfaire simultanément les conditions du niveau bon. |
| `mauvais` | Au moins une valeur dépasse son seuil modéré. |

### Correspondance avec les LED

| Niveau de qualité | État de la LED |
|---|---|
| `bon` | `GREEN` |
| `moyen` | `AMBER` |
| `mauvais` | `RED` |
| Commande manuelle | `OFF` |

### Recommandations de ventilation

- Qualité bonne : aucune action particulière.
- Qualité moyenne : aération ponctuelle d'environ 10 minutes.
- Qualité mauvaise : ventilation immédiate et vérification du système de ventilation.

## 6. Conservation des données

La collection `measurements` peut faire l'objet d'une politique de conservation limitée dans le temps.

Une suppression automatique des anciennes mesures, par exemple après 30 jours, pourrait être envisagée avec un index TTL. Cette fonctionnalité reste une possibilité d'évolution et ne doit pas être considérée comme activée sans configuration effective.

## 7. Conclusion

La structure MongoDB permet de centraliser les informations du système Smart Air Quality Monitoring. Les collections organisent les données par fonctionnalité, tandis que les index facilitent les recherches et que les agrégations permettent d'analyser la qualité de l'air par zone.