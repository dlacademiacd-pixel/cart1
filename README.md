# Formulaire Carte Etudiant

Petit projet pour collecter les informations d'une carte étudiante, stocker dans SQLite et envoyer via **WhatsApp avec photo**.

## Installation

```bash
cd /home/davidloko/Bureau/cart1
npm install
npm start
```

## Utilisation

- **Formulaire**: http://localhost:3000/
- **Admin**: http://localhost:3000/admin (HTTP Basic Auth — `admin` / `password` par défaut)

## Envoi et stockage des photos

L'intégration Twilio a été désactivée dans ce dépôt. Actuellement :

- Les formulaires enregistrent les données et les photos localement dans la base SQLite (`data.db`).
- Les photos sont sauvegardées dans le dossier `public/uploads`.

Si vous souhaitez réactiver l'envoi automatique vers WhatsApp via une API tierce, il faudra ajouter et configurer cette intégration manuellement.

## Architecture

- **Backend**: Express + SQLite
- **Upload photos**: Multer (sauvegarde en `/public/uploads/`)
- **Admin**: Page protégée affichant les enregistrements + photos

## Variables d'environnement

Voir `.env.example` pour les paramètres disponibles.
