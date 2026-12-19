const express = require("express");
const router = express.Router();

const commandeController = require("../controllers/commandeController");
const { requireAuth, requireRole } = require("../middleware/authJwt");

router.post("/", requireAuth, commandeController.creerCommande);
router.get("/", requireAuth, commandeController.listerMesCommandes);
router.get("/toutes", requireAuth, requireRole("admin", "employe"), commandeController.listerToutesCommandes);

module.exports = router;
