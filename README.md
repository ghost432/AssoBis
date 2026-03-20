# AssoBis - Plateforme d'Association de Projets

AssoBis est une plateforme innovante permettant de mettre en relation des porteurs de projets et des associés potentiels. La plateforme facilite la création, la promotion et la gestion de projets entrepreneuriaux.

## Fonctionnalités Principales

- **Dashboard Utilisateur** : Vue d'ensemble des projets, candidatures, messages et notifications.
- **Système de Matching** : Algorithme pour suggérer les meilleurs partenaires en fonction des compétences et des besoins.
- **Gestion de Projets** : Création, édition et promotion de projets (Système de Boost).
- **Communication** : Messagerie intégrée et système de notifications en temps réel.
- **Abonnements** : Gestion des plans Standard, Premium et Elite avec Stripe.
- **Assistant AI** : Chatbot intelligent pour répondre aux questions des utilisateurs.

## Stack Technique

- **Frontend** : Next.js, Framer Motion, Tailwind CSS, Axios.
- **Backend** : Node.js, Express, PostgreSQL, TypeORM, Stripe API.
- **IA** : Intégration LLaMA via Ollama pour l'assistant intelligent.
- **Déploiement** : Nginx, PM2, SSL via Let's Encrypt.

## Installation

1. **Cloner le repository** :
   ```bash
   git clone https://github.com/ghost432/AssoBis.git
   ```

2. **Backend Setup** :
   ```bash
   cd backend
   npm install
   ```
   Remplissez le fichier `.env` à la racine avec vos accès PostgreSQL et Stripe.

3. **Frontend Setup** :
   ```bash
   cd ../frontend
   npm install
   ```
   Configurez les variables d'environnement pour l'API.

4. **Lancement** :
   ```bash
   # Backend
   npm run dev
   # Frontend
   npm run dev
   ```

## Base de données

Un export JSON de la base de données est disponible dans le fichier `database_dump.json`.

## Licence

© 2026 AssoBis. Tous droits réservés.
