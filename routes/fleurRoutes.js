const express = require("express");
const router = express.Router();
const fleurController = require("../controllers/fleurController");
const { optionalAuth } = require("../middleware/authJwt");

router.get("/", optionalAuth, fleurController.listerFleurs);

module.exports = router;
