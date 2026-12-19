# FleurExpress — Application Web Full-Stack (React, Redux, Express, Sequelize)

Application e-commerce de bouquets de fleurs réalisée dans le cadre du module **Technologies Web (M2 GL)**.

## Déploiement en ligne

- **Application déployée (Render)** : https://fleurexpress-tw.onrender.com/
  *(Sur le plan gratuit Render, le premier chargement après une période d'inactivité peut prendre 30 à 50 secondes pour réveiller le serveur.)*

## Technologies utilisées

- **Front-end** : React 19, Redux Toolkit, Vite, Bootstrap 5
- **Back-end** : Node.js, Express 5, Sequelize, SQLite (`database.sqlite`)
- **Authentification & sécurité** : `bcrypt`, `jsonwebtoken` (JWT), cookie `httpOnly`, CORS avec `credentials`


## Installation et démarrage

```bash
npm install
```

### Mode développement (recommandé)

Lancer le serveur back-end et le client Vite dans deux terminaux :

```bash
# Terminal 1 — Back-end Express (http://localhost:5000)
npm run dev

# Terminal 2 — Front-end React/Vite (http://localhost:5173)
npm run client
```

### Mode production (build unique)

```bash
npm run build
npm run server
```

L'application est ensuite accessible sur `http://localhost:5000`.

## Comptes de test (créés sans écrasement)

| Rôle | Login | Mot de passe | Nom complet |
| --- | --- | --- | --- |
| `admin` | `admin` | `123456` | Administrateur FleurExpress |
| `employe` | `karim` | `123456` | Karim Mansouri |
| `client` | `amina` | `123456` | Amina Benali |
