# Modélisation MongoDB — Smart Air Quality Monitoring (Sujet 14)

Équipe : **B** — Binôme : **ferdaous-mariam**  
Base de données : `smart_air` (MongoDB Atlas M0 gratuit)

---

## 1. Choix : collection standard vs Time Series

**Décision : collection standard `measurements` avec index composés** (pas de Time Series).

**Justification** :
- Le volume de données du projet est faible (quelques milliers de mesures pour la démo).
- Les index composés `{ deviceId: 1, timestamp: -1 }` et `{ zone: 1, timestamp: -1 }` couvrent les requêtes principales (historique par nœud, par zone, sur une période).
- Les mises à jour ponctuelles (correction d'une mesure, ajout de champs) sont plus simples sur une collection standard.
- MongoDB Atlas M0 gratuit supporte sans problème ce volume.

**Compromis** : une collection Time Series serait plus adaptée à un très fort volume avec peu de mises à jour, mais pour ce projet pédagogique elle n'apporte pas de gain mesurable. Un index TTL pourra être ajouté plus tard pour la rétention (ex. suppression des mesures > 30 jours) :

```javascript
// Optionnel (rétention) — à ajouter plus tard si besoin
db.measurements.createIndex({ timestamp: 1 }, { expireAfterSeconds: 2592000 }); // 30 jours
```

---

## 2. Collections

### 2.1 `measurements` — mesures horodatées

```javascript
{
  _id: ObjectId,
  deviceId: "air-node-01",
  zone: "Zone A",
  timestamp: ISODate("2026-01-15T10:30:00Z"),
  source: "simulated",          // "real" | "simulated"
  temperature: 22.4,            // °C
  humidity: 48.0,               // %
  pm25: 38.5,                   // µg/m³
  co2: 920,                     // ppm
  indexLevel: "moyen"           // "bon" | "moyen" | "mauvais"
}
```

**Index obligatoires** :

```javascript
db.measurements.createIndex({ deviceId: 1, timestamp: -1 });
db.measurements.createIndex({ zone: 1, timestamp: -1 });
db.measurements.createIndex({ timestamp: -1 });
```

---

### 2.2 `zones_sensors` — nœuds / capteurs par zone

```javascript
{
  _id: ObjectId,
  deviceId: "air-node-01",
  name: "Capteur Air Entrée Nord",
  zone: "Zone A",
  thresholds: {
    pm25GoodMax: 15,
    pm25ModerateMax: 35,
    co2GoodMax: 800,
    co2ModerateMax: 1200
  },
  ledState: "GREEN",            // "GREEN" | "AMBER" | "RED" | "OFF"
  lastIndex: "bon",             // "bon" | "moyen" | "mauvais"
  status: "online",             // "online" | "offline"
  owner: ObjectId("..."),       // référence utilisateur
  lastSeenAt: ISODate
}
```

**Index** :

```javascript
db.zones_sensors.createIndex({ deviceId: 1 }, { unique: true });
db.zones_sensors.createIndex({ zone: 1 });
db.zones_sensors.createIndex({ owner: 1 });
```

---

### 2.3 `alerts` — alertes qualité de l'air / hors ligne

```javascript
{
  _id: ObjectId,
  deviceId: "air-node-01",
  zone: "Zone A",
  type: "AIR_QUALITY",          // "OFFLINE" | "AIR_QUALITY" | "VENTILATION_NEEDED"
  severity: "mauvais",          // "bon" | "moyen" | "mauvais"
  message: "Qualité de l'air mauvaise (PM2.5: 62 µg/m³) — aération recommandée",
  timestamp: ISODate,
  acknowledged: false,
  acknowledgedBy: null,
  acknowledgedAt: null
}
```

**Index** :

```javascript
db.alerts.createIndex({ deviceId: 1, timestamp: -1 });
db.alerts.createIndex({ acknowledged: 1, timestamp: -1 });
db.alerts.createIndex({ zone: 1, severity: 1 });
```

---

### 2.4 `audit_logs` — journal d'audit

```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  action: "COMMAND_LED_ALERT",  // "LOGIN" | "REGISTER" | "COMMAND_LED_ALERT" | "ACK_ALERT" | "NODE_CREATE" | "NODE_UPDATE" | "NODE_DELETE" ...
  target: "air-node-01",
  details: { ledState: "RED", reason: "Test manuel" },
  timestamp: ISODate,
  ip: "127.0.0.1"
}
```

**Index** :

```javascript
db.audit_logs.createIndex({ userId: 1, timestamp: -1 });
db.audit_logs.createIndex({ action: 1, timestamp: -1 });
```

---

## 3. Pipelines d'agrégation obligatoires

### 3.1 Classement des zones et qualité moyenne (`$match` + `$group` + `$sort`)

```javascript
db.measurements.aggregate([
  { $match: { timestamp: { $gte: fromDate, $lte: toDate } } },
  { $group: {
      _id: "$zone",
      avgPm25: { $avg: "$pm25" },
      avgCo2: { $avg: "$co2" },
      avgTemperature: { $avg: "$temperature" },
      avgHumidity: { $avg: "$humidity" },
      sampleCount: { $sum: 1 }
  }},
  { $sort: { avgPm25: 1 } }   // du plus sain au plus pollué
]);
```

### 3.2 Répartition par tranche de concentration (`$bucket`)

```javascript
db.measurements.aggregate([
  { $match: { zone: "Zone A" } },
  { $bucket: {
      groupBy: "$pm25",
      boundaries: [0, 15, 35, 75, 150, 500],
      default: "other",
      output: {
        count: { $sum: 1 },
        avgCo2: { $avg: "$co2" }
      }
  }}
]);
```

### 3.3 Synthèse multi-zones avec seuils (`$match` + `$group`)

```javascript
db.measurements.aggregate([
  { $match: { timestamp: { $gte: fromDate } } },
  { $group: {
      _id: { zone: "$zone", indexLevel: "$indexLevel" },
      count: { $sum: 1 }
  }},
  { $sort: { "_id.zone": 1, "_id.indexLevel": 1 } }
]);
```

---

## 4. Règles métier (indice pédagogique)

- **`bon`** : PM2.5 ≤ `pm25GoodMax` ET CO2 ≤ `co2GoodMax`
- **`moyen`** : PM2.5 ≤ `pm25ModerateMax` ET CO2 ≤ `co2ModerateMax`
- **`mauvais`** : au-delà des seuils `moderateMax`

**LED associée** :
- `bon` → `GREEN`
- `moyen` → `AMBER`
- `mauvais` → `RED`
- `OFF` → commande manuelle