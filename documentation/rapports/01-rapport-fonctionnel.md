

# Rapport fonctionnel
## Smart Air Quality Monitoring — Sujet 14

**Équipe : Maryam Laftit et Ferdaous Benhamza**  
**Équipe pédagogique : B**

## 1. Introduction

La qualité de l'air représente un enjeu important pour la santé et le bien-être. La surveillance des conditions environnementales permet de détecter les situations où la qualité de l'air devient insuffisante et d'informer les utilisateurs.

Le projet **Smart Air Quality Monitoring** consiste à concevoir un système intelligent de surveillance de la qualité de l'air basé sur l'Internet des objets (IoT).

## 2. Problématique

Comment surveiller la qualité de l'air en temps réel, centraliser les mesures et informer les utilisateurs lorsqu'une situation nécessite une attention particulière ?

## 3. Objectifs du projet

Les principaux objectifs sont :

- Collecter les données environnementales à l'aide de capteurs.
- Transmettre les mesures à un serveur via MQTT.
- Stocker et organiser les mesures dans une base de données.
- Afficher les informations dans une interface web.
- Détecter les niveaux de qualité de l'air.
- Générer des alertes en cas de situation anormale.
- Permettre le contrôle d'un actionneur LED selon le niveau détecté.
- Gérer les utilisateurs et leurs autorisations.

## 4. Acteurs du système

Le système distingue deux principaux rôles :

### 4.1. Utilisateur (USER)

L'utilisateur peut notamment :

- Se connecter à l'application.
- Consulter le tableau de bord.
- Visualiser les nœuds et les mesures disponibles.
- Consulter le classement des zones.
- Consulter les alertes.

### 4.2. Administrateur (ADMIN)

L'administrateur dispose de fonctionnalités supplémentaires :

- Gérer les utilisateurs.
- Gérer les nœuds.
- Envoyer des commandes à l'actionneur LED.
- Consulter les journaux d'audit.
- Accéder aux opérations réservées à l'administration.

## 5. Fonctionnalités principales

| Fonctionnalité | Description |
|---|---|
| Authentification | Connexion et inscription des utilisateurs. |
| Surveillance | Consultation des mesures collectées. |
| Gestion des nœuds | Consultation et administration des dispositifs. |
| Classement des zones | Comparaison des zones selon les mesures. |
| Alertes | Consultation et acquittement des alertes selon les autorisations. |
| Commande LED | Contrôle de l'actionneur par l'administrateur. |
| Audit | Consultation des actions enregistrées. |

## 6. Classification de la qualité de l'air

Le système utilise trois niveaux d'indice :

- **Bon :** conditions satisfaisantes.
- **Moyen :** qualité intermédiaire nécessitant une surveillance.
- **Mauvais :** qualité insuffisante nécessitant une attention particulière.

L'actionneur LED peut représenter les différents états :

- Vert : GREEN.
- Orange : AMBER.
- Rouge : RED.
- Éteint : OFF.

## 7. Contraintes et exigences

Le système doit :

- Assurer une communication entre les composants.
- Protéger l'accès aux fonctionnalités selon le rôle.
- Stocker les mesures dans une base de données.
- Permettre la consultation des données depuis une interface web.
- Prendre en charge les données provenant d'une source réelle ou simulée.

## 8. Conclusion

Le projet Smart Air Quality Monitoring vise à développer une solution IoT permettant de collecter, centraliser et visualiser les informations relatives à la qualité de l'air. Il associe une partie matérielle, un système backend et une interface frontend afin de proposer une solution de surveillance intégrée.

