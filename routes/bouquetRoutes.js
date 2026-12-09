const express = require("express");
const router = express.Router();

const upload = require("../middleware/upload");
const { optionalAuth, requireAuth } = require("../middleware/authJwt");
const bouquetController = require("../controllers/bouquetController");

// Lister tous les bouquets (sans prix ni likes si non authentifié)
router.get("/", optionalAuth, bouquetController.listerBouquets);

// Obtenir le nombre de likes et la liste des utilisateurs qui ont liké un bouquet
router.get("/:id/likes", requireAuth, bouquetController.obtenirLikesBouquet);

// Liker ou unliker un bouquet (authentification requise)
router.post("/:id/like", requireAuth, bouquetController.toggleLike);

// Obtenir un bouquet spécifique
router.get("/:id", optionalAuth, bouquetController.obtenirBouquet);

// Ajouter un bouquet avec ses fleurs (authentification requise)
router.post("/", requireAuth, upload.single("image"), bouquetController.ajouterBouquet);

// Modifier un bouquet existant (authentification requise)
router.put("/:id", requireAuth, upload.single("image"), bouquetController.modifierBouquet);

// Supprimer un bouquet (authentification requise)
router.delete("/:id", requireAuth, bouquetController.supprimerBouquet);

module.exports = router;
