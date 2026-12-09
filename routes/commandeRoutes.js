const express = require("express");
const router = express.Router();

const commandeController = require("../controllers/commandeController");
const { requireAuth } = require("../middleware/authJwt");

router.post("/", requireAuth, commandeController.creerCommande);
router.get("/", requireAuth, commandeController.listerMesCommandes);

module.exports = router;
