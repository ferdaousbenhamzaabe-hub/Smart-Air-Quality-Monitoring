# ESP32 — Montage et procédures de test

**Projet :** Smart Air Quality Monitoring — Sujet 14  
**Équipe :** B  
**Binôme :** ferdaous-maryam

Ce document présente le matériel utilisé, les branchements des capteurs et actionneurs, la configuration de l'ESP32 et les procédures de test.

## 1. Matériel utilisé

- ESP32 DevKit V1
- Capteur de gaz MQ-135
- Capteur de température et d'humidité DHT22
- LED verte
- LED orange
- LED rouge
- Buzzer
- Résistances de 220 à 330 Ω pour les LED
- Deux résistances de 10 kΩ pour le diviseur de tension du MQ-135
- Câbles de connexion et breadboard

## 2. Environnement logiciel

Les outils utilisés sont :

- Arduino IDE
- Carte : ESP32 Dev Module / ESP32 DevKit V1
- Moniteur série : 115200 bauds

### Bibliothèques Arduino

Installer les bibliothèques suivantes depuis le gestionnaire de bibliothèques Arduino :

- `PubSubClient`
- `ArduinoJson`
- `DHTesp`

## 3. Branchement des composants

Les broches utilisées dans le programme `src/main.ino` sont les suivantes :

| Composant | Broche ESP32 | Description |
|---|---:|---|
| MQ-135 | GPIO 34 | Sortie analogique AO |
| DHT22 | GPIO 4 | Données DATA |
| LED verte | GPIO 2 | Indication de bonne qualité |
| LED orange | GPIO 18 | Indication de qualité moyenne |
| LED rouge | GPIO 19 | Indication de mauvaise qualité |
| Buzzer | GPIO 25 | Signal sonore |

### Alimentation des capteurs

**DHT22 :**
- VCC → 3.3V
- GND → GND
- DATA → GPIO 4

**MQ-135 :**
- VCC → VIN / 5V
- GND → GND commun
- AO → circuit diviseur de tension puis GPIO 34
- DO : non utilisé

**LED :**

Chaque LED est connectée à sa broche GPIO avec une résistance de 220 à 330 Ω.

**Buzzer :**

Le buzzer est commandé par GPIO 25. Si son courant dépasse ce que la broche ESP32 peut fournir, utiliser un transistor NPN et une alimentation adaptée.

## 4. Protection de l'entrée analogique MQ-135

La sortie analogique du module MQ-135 peut atteindre une tension supérieure à celle acceptée par l'entrée de l'ESP32.

Il faut donc utiliser un diviseur de tension avec deux résistances de 10 kΩ :

```text
MQ-135 AO
    |
  10 kΩ
    |
    +---------- GPIO 34 (ESP32)
    |
  10 kΩ
    |
   GND
```

Ce montage divise approximativement la tension d'entrée par deux.

**Attention :** ne jamais connecter directement une sortie analogique de 5V à une broche GPIO de l'ESP32.

## 5. Configuration Wi-Fi et MQTT

Avant de téléverser le programme, ouvrir :

`esp32/src/main.ino`

Renseigner les informations de connexion Wi-Fi dans les variables prévues à cet effet :

```cpp
WIFI_SSID
WIFI_PASSWORD
```

Vérifier également que l'identifiant `DEVICE_ID` correspond à celui du nœud enregistré dans la base MongoDB, si le nœud existe déjà.

Le broker MQTT utilisé est :

```text
broker.emqx.io
```

Les topics utilisés suivent le préfixe :

```text
kit-esp32/14/B/ferdaous-mariam/
```

## 6. Seuils du capteur MQ-135

Le programme utilise des seuils provisoires sur la valeur brute lue par le convertisseur analogique :

| Valeur brute ADC | Interprétation |
|---|---|
| Inférieure à 1000 | Pas de détection selon le seuil configuré |
| À partir de 1000 | Détection selon le seuil configuré |
| À partir de 1400 | Niveau élevé selon le seuil configuré |

Ces valeurs sont des seuils expérimentaux de lecture ADC. Elles ne représentent pas directement une concentration de gaz en ppm.

Le MQ-135 nécessite une période de stabilisation et un étalonnage adapté aux conditions d'utilisation. Les seuils doivent donc être ajustés après les essais.

## 7. Données transmises

En mode matériel réel, le programme peut transmettre notamment :

- `source` : origine des données (`real`)
- `mq135Raw` : valeur brute du capteur MQ-135
- `gasDetected` : état de détection du gaz
- `temperature` : température fournie par le DHT22
- `humidity` : humidité fournie par le DHT22
- `indexLevel` : niveau de qualité calculé
- `ledState` : état de la LED

Les champs PM2.5 et CO2 utilisés dans le scénario simulé ne doivent pas être confondus avec la valeur brute du MQ-135.

## 8. Procédure de test

### Test 1 — Vérification du matériel

1. Vérifier les branchements de l'ESP32 et des capteurs.
2. Vérifier l'alimentation.
3. Connecter l'ESP32 à l'ordinateur.
4. Sélectionner la carte ESP32 Dev Module dans Arduino IDE.
5. Vérifier le port COM utilisé.

### Test 2 — Téléversement du programme

1. Ouvrir `src/main.ino`.
2. Vérifier les paramètres Wi-Fi.
3. Compiler le programme.
4. Téléverser le programme sur l'ESP32.
5. Ouvrir le moniteur série à 115200 bauds.

### Test 3 — Vérification des mesures

Vérifier dans le moniteur série :

- La lecture du capteur MQ-135.
- La détection éventuelle de gaz.
- Les mesures de température et d'humidité du DHT22.

### Test 4 — Vérification MQTT

Démarrer le backend depuis le dossier `backend` :

```bash
npm.cmd start
```

Vérifier les messages de connexion MQTT et la réception des mesures.

Les mesures doivent être publiées sur le topic `telemetry`.

### Test 5 — Vérification des commandes LED

Envoyer une commande depuis l'application ou le backend.

Vérifier que l'ESP32 reçoit la commande sur le topic `command` et que l'état de la LED est mis à jour.

## 9. Vérification dans MongoDB

Pour associer le nœud physique à un équipement enregistré dans la base de données, vérifier que son identifiant correspond au champ `deviceId` de la collection `zones_sensors`.

Exemple d'identifiant utilisé :

```text
air-node-esp32-01
```

Les mesures peuvent être reçues même si le nœud n'est pas encore enregistré, mais la synchronisation de son état et des commandes peut nécessiter son enregistrement préalable.

## 10. Remarque sur l'horodatage

Le firmware actuel peut publier un champ `timestamp` vide. Dans ce cas, le backend utilise l'heure de réception des données.

La synchronisation de l'heure par NTP n'est pas encore intégrée au firmware.