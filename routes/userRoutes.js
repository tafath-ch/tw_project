const express = require("express");
const router = express.Router();

const userController = require("../controllers/userController");
const { requireAuth } = require("../middleware/authJwt");

// Connexion via /api/user ou /api/user/login
router.post("/", userController.login);
router.post("/login", userController.login);

// Profil utilisateur courant via JWT
router.get("/me", requireAuth, userController.me);

// Déconnexion (révocation du token JWT)
router.post("/logout", userController.logout);

module.exports = router;
