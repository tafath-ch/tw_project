# FleurExpress — Application Web Full-Stack (React, Redux, Express, Sequelize)

Application e-commerce de bouquets de fleurs réalisée dans le cadre du module **Technologies Web (M2 GL)**.

## Technologies utilisées

- **Front-end** : React 19, Redux Toolkit, Vite, Bootstrap 5
- **Back-end** : Node.js, Express 5, Sequelize, SQLite (`database.sqlite`)
- **Authentification & sécurité** : `bcrypt`, `jsonwebtoken` (JWT), cookie `httpOnly`, CORS avec `credentials`

## Structure du projet

```text
tw_project/
├── frontend/                    # Application front-end React / Redux (Vite)
│   ├── index.html
│   ├── vite.config.mjs
│   └── src/
│       ├── components/          # Composants UI (Navbar, BouquetCard, PanierModal, MesAchatsModal, ...)
│       ├── store/               # Slices Redux (auth, bouquets, fleurs, panier)
│       ├── utils/               # Helpers API (credentials: "include") et rôles
│       ├── App.jsx
│       └── main.jsx
├── backend/                     # Serveur back-end Express / Sequelize / SQLite
│   ├── config/                  # Connexion Sequelize / SQLite
│   ├── controllers/             # Contrôleurs Express (bouquets, fleurs, user, commandes)
│   ├── middleware/              # authJwt.js (optionalAuth, requireAuth, requireRole) & upload.js
│   ├── models/                  # Modèles Sequelize et associations
│   ├── public/                  # Ressources statiques (CSS, images, uploads)
│   ├── routes/                  # Routeurs Express (/api/bouquets, /api/fleurs, /api/user, /api/commandes)
│   ├── seeders/                 # Données de test sans écrasement (findOrCreate)
│   ├── src/                     # Source Tailwind CSS (input.css)
│   ├── utils/                   # Utilitaires métier (calcul de prix, validation)
│   ├── views/                   # Pages HTML statiques TP2 (Bootstrap / Tailwind)
│   └── server.js                # Point d'entrée serveur Express (port 5000)
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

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

## Série de TP N°3 (suite) — Exercice 4 : Rôles, cookies, JWT

### Fonctionnalités implémentées

1. **Rôles utilisateur (`User`, seed, JWT et Redux)**
   - Ajout de l'attribut `role` au modèle `User` (défaut : `"client"`).
   - Données de test initialisées sans écrasement (`findOrCreate`) avec au moins un utilisateur de chaque rôle (`client`, `employe`, `admin`).
   - Le JWT généré au login inclut `id`, `login`, `nomComplet` et `role`.
   - La réponse de login renvoie `user` (avec `role`) et `token`, stockés dans le state global Redux (`authSlice.js`).

2. **Middleware `requireRole` et protection back-end**
   - `requireRole(...roles)` dans `backend/middleware/authJwt.js` protège :
     - `POST /api/bouquets`, `PUT /api/bouquets/:id`, `DELETE /api/bouquets/:id` → `admin` ou `employe`
     - `GET /api/commandes/toutes` → `admin` ou `employe`
   - **Codes HTTP** :
     - `401 Unauthorized` si l'utilisateur n'est pas authentifié (jeton absent, invalide, expiré ou révoqué).
     - `403 Forbidden` si l'utilisateur est authentifié mais n'a pas le rôle requis (il est identifié mais n'a pas les droits).

3. **Affichage conditionnel côté front-end**
   - Les boutons **Ajouter**, **Modifier** et **Supprimer** un bouquet (et **Toutes les commandes**) ne sont affichés que si `canManageBouquets(auth)` est vrai (`employe` ou `admin`).
   - **Pourquoi la vérification React seule ne suffit pas ?** Parce que le front-end s'exécute côté client et peut être contourné (DevTools, Postman, `curl`). La vraie sécurité doit toujours être appliquée côté back-end (`requireAuth` + `requireRole`).
   - **Comment tester ?** Envoyer un `DELETE /api/bouquets/9999` sans token (`401`), avec le token/cookie d'un `client` comme `amina` (`403`), puis avec celui d'un `employe` comme `karim` (`404`, donc autorisé par le middleware).

4. **Historique des achats (« Mes achats »)**
   - `GET /api/commandes` renvoie les achats de l'utilisateur authentifié (`where: { UserId: req.user.id }`) avec date, bouquets et `montantTotal` calculé côté back-end.
   - Le nouveau composant `frontend/src/components/MesAchatsModal.jsx` affiche cet historique depuis le sous-menu du nom de l'utilisateur (**Mes achats**).
   - **Un utilisateur peut-il consulter les achats d'un autre utilisateur ?** Non sur `GET /api/commandes`, car le back-end ignore tout identifiant envoyé par le client et filtre strictement sur `req.user.id` issu du JWT vérifié. Seuls `employe` et `admin` accèdent à la route globale `GET /api/commandes/toutes` protégée par `requireRole`.

5. **Cookie `httpOnly`, `/api/user/me` et persistance après F5**
   - Au login (`POST /api/user` / `POST /api/user/login`), le back-end place le JWT dans un cookie `token` avec `httpOnly: true`, `sameSite: "lax"`, `maxAge: 3600000` (1 heure) et `path: "/"`.
   - Au logout (`POST /api/user/logout`), le cookie est effacé (`clearCookie`) et le token est révoqué côté serveur (`revokedTokens`).
   - `extractToken(req)` accepte le JWT depuis l'en-tête `Authorization: Bearer <token>` **ou** depuis le cookie `httpOnly`.
   - `GET /api/user/me` (protégée par `requireAuth`) renvoie `id`, `login`, `nomComplet` et `role` ; elle est appelée automatiquement au chargement de l'application (`frontend/src/App.jsx` → `dispatch(verifyToken())`) pour restaurer Redux après un rafraîchissement (`F5`).
   - **Configuration `fetch` et CORS** : `credentials: "include"` côté front-end (`frontend/src/utils/api.js`) et `cors({ origin: true, credentials: true })` côté back-end (`backend/server.js`).
   - **Pourquoi le cookie doit être `httpOnly` ?** Pour empêcher sa lecture via JavaScript (`document.cookie`) et ainsi limiter le vol du JWT en cas de faille XSS.

### Autres améliorations incluses

- **Compteur du panier** : `Panier (N)` affiche le nombre de bouquets distincts (`panierItems.length`) tout en conservant les quantités et le calcul du total dans la modale du panier.
- **Formulaire de commande** : ajout de `CommandeForm.jsx` permettant de commander plusieurs bouquets directement depuis la page principale.
