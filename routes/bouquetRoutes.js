const express = require("express");
const router = express.Router();

const upload = require("../middleware/upload");
const { optionalAuth, requireAuth, requireRole } = require("../middleware/authJwt");
const bouquetController = require("../controllers/bouquetController");

// Lister tous les bouquets (sans prix ni likes si non authentifié)
router.get("/", optionalAuth, bouquetController.listerBouquets);

// Obtenir le nombre de likes et la liste des utilisateurs qui ont liké un bouquet
router.get("/:id/likes", requireAuth, bouquetController.obtenirLikesBouquet);

// Liker ou unliker un bouquet (authentification requise)
router.post("/:id/like", requireAuth, bouquetController.toggleLike);

// Obtenir un bouquet spécifique
router.get("/:id", optionalAuth, bouquetController.obtenirBouquet);

// Ajouter un bouquet avec ses fleurs (admin ou employe uniquement)
router.post("/", requireAuth, requireRole("admin", "employe"), upload.single("image"), bouquetController.ajouterBouquet);

// Modifier un bouquet existant (admin ou employe uniquement)
router.put("/:id", requireAuth, requireRole("admin", "employe"), upload.single("image"), bouquetController.modifierBouquet);

// Supprimer un bouquet (admin ou employe uniquement)
router.delete("/:id", requireAuth, requireRole("admin", "employe"), bouquetController.supprimerBouquet);

module.exports = router;
