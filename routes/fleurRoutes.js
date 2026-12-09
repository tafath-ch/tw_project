const express = require("express");
const router = express.Router();
const fleurController = require("../controllers/fleurController");

router.get("/", fleurController.listerFleurs);

module.exports = router;
