const express = require("express");
const router = express.Router();

const upload = require("../middleware/upload");
const bouquetController = require("../controllers/bouquetController");

// Lister tous les bouquets
router.get("/", bouquetController.listerBouquets);

// Obtenir le nombre de likes et la liste des utilisateurs qui ont liké un bouquet
router.get("/:id/likes", bouquetController.obtenirLikesBouquet);

// Liker ou unliker un bouquet
router.post("/:id/like", bouquetController.toggleLike);

// Obtenir un bouquet spécifique
router.get("/:id", bouquetController.obtenirBouquet);

// Ajouter un bouquet avec ses fleurs
router.post("/", upload.single("image"), bouquetController.ajouterBouquet);

// Modifier un bouquet existant
router.put("/:id", upload.single("image"), bouquetController.modifierBouquet);

// Supprimer un bouquet
router.delete("/:id", bouquetController.supprimerBouquet);

module.exports = router;
