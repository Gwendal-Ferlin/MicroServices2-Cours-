# TP2 – Application de réservation d’événements (microservices)

Application de réservation d’événements culturels et sportifs, architecture microservices (EPSI 2026).

## Architecture

- **4 services** : Utilisateurs (MongoDB), Événements (PostgreSQL), Réservations (PostgreSQL), Paiements (mock)
- **2 bases de données** : MongoDB (utilisateurs), PostgreSQL (événements + réservations)
- **1 frontend** : React (Vite)
- Communication entre services : HTTP REST

## Démarrage avec Docker

```bash
docker compose up --build
```

- Frontend : http://localhost:5173
- Service Utilisateurs : http://localhost:3001
- Service Événements : http://localhost:3002
- Service Réservations : http://localhost:3003
- Service Paiements : http://localhost:3004

## Parcours utilisateur

1. S’inscrire / se connecter (Service Utilisateurs)
2. Consulter les événements (Service Événements)
3. Réserver des places (Service Réservations → Paiements simulé → confirmation)
4. Suivre ses réservations (Service Réservations)
5. Gérer son profil (Service Utilisateurs)

## Développement local (sans Docker)

- Démarrer MongoDB et PostgreSQL localement (ports 27017 et 5432).
- Créer la base `events_db` pour PostgreSQL.
- Dans chaque dossier de service : `npm install && npm run dev`.
- Frontend : `cd frontend && npm install && npm run dev`.

Variables d’environnement : voir `.env.example`.
