const { Fleur } = require("../models");

/**
 * Parse and validate bouquet flower composition, merging duplicate flower IDs.
 */
function lireFleurs(donnees) {
    let fleurs = donnees;

    if (typeof fleurs === "string") {
        fleurs = JSON.parse(fleurs);
    }

    if (!Array.isArray(fleurs)) {
        throw new Error("La composition du bouquet est invalide.");
    }

    const composition = new Map();

    for (const ligne of fleurs) {
        const fleurId = Number(ligne.fleurId);
        const nombre = Number(ligne.nombre);

        if (
            !Number.isInteger(fleurId) ||
            fleurId <= 0 ||
            !Number.isInteger(nombre) ||
            nombre <= 0
        ) {
            throw new Error("Type de fleur ou quantité invalide.");
        }

        composition.set(
            fleurId,
            (composition.get(fleurId) || 0) + nombre
        );
    }

    return Array.from(composition, ([fleurId, nombre]) => ({
        fleurId,
        nombre
    }));
}

/**
 * Calculate total price of a flower composition from database unit prices.
 */
async function calculerPrixTotal(composition) {
    let total = 0;

    for (const ligne of composition) {
        const fleur = await Fleur.findByPk(ligne.fleurId);
        if (!fleur) {
            throw new Error("Une fleur sélectionnée n'existe pas.");
        }
        total += Number(fleur.prixUnitaire) * ligne.nombre;
    }

    return total;
}

module.exports = {
    lireFleurs,
    calculerPrixTotal
};
