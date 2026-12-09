const { Fleur } = require("../models");

exports.listerFleurs = async (req, res) => {
    try {
        const fleurs = await Fleur.findAll({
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
