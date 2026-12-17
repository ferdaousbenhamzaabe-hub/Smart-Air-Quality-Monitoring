# Diagramme de cas d'utilisation — Sujet 14

```@startuml
left to right direction
skinparam packageStyle rectangle
skinparam actorStyle awesome
skinparam shadowing false

title Diagramme de cas d'utilisation — Smart Air Quality Monitoring (Sujet 14, Équipe B - ferdaous-mariam)

actor "USER" as user
actor "ADMIN" as admin

rectangle "Smart Air Quality Monitoring" {
    usecase "Se connecter / s'inscrire" as UC1
    usecase "Consulter le dashboard temps réel" as UC2
    usecase "Voir le badge REAL / SIMULATED" as UC3
    usecase "Consulter le classement des zones" as UC4
    usecase "Voir les recommandations d'aération" as UC5
    usecase "Consulter l'historique des mesures" as UC6
    usecase "Commander la LED d'un nœud autorisé" as UC7
    usecase "Consulter les alertes" as UC8
    usecase "Acquitter une alerte" as UC9
    usecase "Gérer les nœuds / zones / seuils" as UC10
    usecase "Gérer les utilisateurs et rôles" as UC11
    usecase "Consulter le journal d'audit" as UC12

    UC2 ..> UC3 : <<include>>
    UC4 ..> UC5 : <<include>>
}

user --> UC1
user --> UC2
user --> UC4
user --> UC5
user --> UC6
user --> UC7
user --> UC8

admin --> UC1
admin --> UC2
admin --> UC4
admin --> UC5
admin --> UC6
admin --> UC7
admin --> UC8
admin --> UC9
admin --> UC10
admin --> UC11
admin --> UC12

@enduml
```