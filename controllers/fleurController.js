const { Fleur } = require("../models");

exports.listerFleurs = async (req, res) => {
    try {
        const isAuthenticated = Boolean(req.user && req.user.id);
        const attributes = isAuthenticated
            ? ["id", "nom", "description", "prixUnitaire", "createdAt", "updatedAt"]
            : ["id", "nom", "description", "createdAt", "updatedAt"];

        const fleurs = await Fleur.findAll({
            attributes,
            order: [["nom", "ASC"]]
        });
        res.json(fleurs);
    } catch (erreur) {
        console.error("Erreur récupération fleurs :", erreur);
        res.status(500).json({
            message: "Erreur lors de la récupération des fleurs."
        });
    }
};
