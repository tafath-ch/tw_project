const {
    sequelize,
    Bouquet,
    Fleur,
    User,
    Like,
    BouquetFleur,
    TransactionBouquet,
    Brouillon
} = require("../models");
const { lireFleurs, calculerPrixTotal } = require("../utils/bouquetUtils");

/**
 * Format a Bouquet Sequelize instance into a JSON response object.
 * Si l'utilisateur n'est pas authentifié (isAuthenticated === false),
 * on masque totalLikes, prixTotal et les prix unitaires des fleurs.
 */
async function formaterBouquet(bouquet, activeUserId = null, isAuthenticated = false) {
    const donnees = bouquet.toJSON();

    let prixTotal = 0;
    const fleursFormatees = (donnees.fleurs || []).map((fleur) => {
        if (isAuthenticated) {
            prixTotal +=
                Number(fleur.prixUnitaire) *
                Number(fleur.BouquetFleur ? fleur.BouquetFleur.nombre : 0);
            return fleur;
        }
        const { prixUnitaire, ...fleurSansPrix } = fleur;
        return fleurSansPrix;
    });

    if (!isAuthenticated) {
        const { totalLikes: _ignoredTotalLikes, ...bouquetSansInfosPrivees } = donnees;
        return {
            ...bouquetSansInfosPrivees,
            fleurs: fleursFormatees
        };
    }

    const totalLikes = await Like.count({
        where: { BouquetId: bouquet.id }
    });

    let liked = false;
    if (activeUserId) {
        const userLike = await Like.findOne({
            where: {
                BouquetId: bouquet.id,
                UserId: activeUserId
            }
        });
        liked = Boolean(userLike);
    }

    return {
        ...donnees,
        fleurs: fleursFormatees,
        prixTotal,
        liked,
        totalLikes
    };
}

// ======================================
// 1. LISTER LES BOUQUETS
// ======================================
exports.listerBouquets = async (req, res) => {
    try {
        const bouquets = await Bouquet.findAll({
            include: [{
                model: Fleur,
                as: "fleurs",
                through: {
                    attributes: ["nombre"]
                }
            }],
            order: [["id", "ASC"]]
        });

        const isAuthenticated = Boolean(req.user && req.user.id);
        const activeUserId = isAuthenticated ? req.user.id : null;

        const resultat = await Promise.all(
            bouquets.map((bouquet) => formaterBouquet(bouquet, activeUserId, isAuthenticated))
        );

        res.json(resultat);
    } catch (erreur) {
        console.error("Erreur récupération bouquets :", erreur);
        res.status(500).json({
            message: "Erreur lors de la récupération des bouquets."
        });
    }
};

// ======================================
// 2. OBTENIR UN BOUQUET PAR ID
// ======================================
exports.obtenirBouquet = async (req, res) => {
    try {
        const bouquet = await Bouquet.findByPk(req.params.id, {
            include: [{
                model: Fleur,
                as: "fleurs",
                through: { attributes: ["nombre"] }
            }]
        });

        if (!bouquet) {
            return res.status(404).json({
                message: "Bouquet introuvable."
            });
        }

        const isAuthenticated = Boolean(req.user && req.user.id);
        const activeUserId = isAuthenticated ? req.user.id : null;
        const resultat = await formaterBouquet(bouquet, activeUserId, isAuthenticated);

        res.json(resultat);
    } catch (erreur) {
        console.error("Erreur récupération bouquet :", erreur);
        res.status(500).json({
            message: "Erreur lors de la récupération du bouquet."
        });
    }
};

// ======================================
// 3. AJOUTER UN BOUQUET AVEC SES FLEURS
// ======================================
exports.ajouterBouquet = async (req, res) => {
    let transaction;

    try {
        const { nom, description, brouillonId, imageUrl } = req.body;

        if (!nom || !description) {
            return res.status(400).json({
                message: "Le nom et la description sont obligatoires."
            });
        }

        const imagePath = req.file
            ? "/assets/uploads/" + req.file.filename
            : (imageUrl ? imageUrl.trim() : null);

        if (!imagePath) {
            return res.status(400).json({
                message: "Veuillez choisir une image."
            });
        }

        const fleurs = lireFleurs(req.body.fleurs);

        if (fleurs.length === 0) {
            return res.status(400).json({
                message: "Ajoutez au moins une fleur."
            });
        }

        await calculerPrixTotal(fleurs);

        let brouillon = null;
        if (brouillonId && req.user && req.user.id) {
            brouillon = await Brouillon.findOne({
                where: {
                    id: brouillonId,
                    UserId: req.user.id
                }
            });
        }

        transaction = await sequelize.transaction();

        const nouveauBouquet = await Bouquet.create({
            nom: nom.trim(),
            description: description.trim(),
            image: imagePath,
            totalLikes: 0
        }, { transaction });

        for (const ligne of fleurs) {
            await BouquetFleur.create({
                BouquetId: nouveauBouquet.id,
                FleurId: ligne.fleurId,
                nombre: ligne.nombre
            }, { transaction });
        }

        if (brouillon) {
            await brouillon.destroy({ transaction });
        }

        await transaction.commit();

        const bouquetComplet = await Bouquet.findByPk(nouveauBouquet.id, {
            include: [{
                model: Fleur,
                as: "fleurs",
                through: { attributes: ["nombre"] }
            }]
        });

        const formatted = await formaterBouquet(bouquetComplet, req.user.id, true);

        res.status(201).json({
            message: "Bouquet ajouté avec succès !",
            bouquet: formatted
        });
    } catch (erreur) {
        if (transaction) {
            await transaction.rollback();
        }
        console.error("Erreur ajout bouquet :", erreur);
        res.status(500).json({
            message: erreur.message || "Erreur lors de l'ajout du bouquet."
        });
    }
};

// ======================================
// 4. MODIFIER UN BOUQUET
// ======================================
exports.modifierBouquet = async (req, res) => {
    let transaction;

    try {
        const bouquet = await Bouquet.findByPk(req.params.id);

        if (!bouquet) {
            return res.status(404).json({
                message: "Bouquet introuvable."
            });
        }

        const { nom, description, imageUrl } = req.body;
        let fleurs = null;

        if (req.body.fleurs !== undefined) {
            fleurs = lireFleurs(req.body.fleurs);
            if (fleurs.length === 0) {
                return res.status(400).json({
                    message: "Ajoutez au moins une fleur."
                });
            }
            await calculerPrixTotal(fleurs);
        }

        transaction = await sequelize.transaction();

        const champs = {};
        if (nom !== undefined && nom.trim()) {
            champs.nom = nom.trim();
        }
        if (description !== undefined && description.trim()) {
            champs.description = description.trim();
        }
        if (req.file) {
            champs.image = "/assets/uploads/" + req.file.filename;
        } else if (imageUrl && imageUrl.trim()) {
            champs.image = imageUrl.trim();
        }

        await bouquet.update(champs, { transaction });

        if (fleurs) {
            await BouquetFleur.destroy({
                where: { BouquetId: bouquet.id },
                transaction
            });

            for (const ligne of fleurs) {
                await BouquetFleur.create({
                    BouquetId: bouquet.id,
                    FleurId: ligne.fleurId,
                    nombre: ligne.nombre
                }, { transaction });
            }
        }

        await transaction.commit();

        const bouquetMisAJour = await Bouquet.findByPk(bouquet.id, {
            include: [{
                model: Fleur,
                as: "fleurs",
                through: { attributes: ["nombre"] }
            }]
        });

        const formatted = await formaterBouquet(bouquetMisAJour, req.user.id, true);

        res.json({
            message: "Bouquet modifié avec succès !",
            bouquet: formatted
        });
    } catch (erreur) {
        if (transaction) {
            await transaction.rollback();
        }
        console.error("Erreur modification bouquet :", erreur);
        res.status(500).json({
            message: erreur.message || "Erreur lors de la modification du bouquet."
        });
    }
};

// ======================================
// 5. SUPPRIMER UN BOUQUET
// ======================================
exports.supprimerBouquet = async (req, res) => {
    let transaction;

    try {
        const bouquet = await Bouquet.findByPk(req.params.id);

        if (!bouquet) {
            return res.status(404).json({
                message: "Bouquet introuvable."
            });
        }

        transaction = await sequelize.transaction();

        await BouquetFleur.destroy({
            where: { BouquetId: bouquet.id },
            transaction
        });

        await Like.destroy({
            where: { BouquetId: bouquet.id },
            transaction
        });

        await TransactionBouquet.destroy({
            where: { BouquetId: bouquet.id },
            transaction
        });

        await bouquet.destroy({ transaction });

        await transaction.commit();

        res.json({
            message: "Bouquet supprimé avec succès.",
            id: Number(req.params.id)
        });
    } catch (erreur) {
        if (transaction) {
            await transaction.rollback();
        }
        console.error("Erreur suppression bouquet :", erreur);
        res.status(500).json({
            message: "Erreur lors de la suppression du bouquet."
        });
    }
};

// ======================================
// 6. LIKE / UNLIKE UN BOUQUET
// ======================================
exports.toggleLike = async (req, res) => {
    try {
        const bouquetId = Number(req.params.id);
        const userId = req.user.id;

        const bouquet = await Bouquet.findByPk(bouquetId);
        if (!bouquet) {
            return res.status(404).json({
                message: "Bouquet introuvable."
            });
        }

        const ancienLike = await Like.findOne({
            where: {
                UserId: userId,
                BouquetId: bouquetId
            }
        });

        let liked;
        if (ancienLike) {
            await ancienLike.destroy();
            liked = false;
        } else {
            await Like.create({
                UserId: userId,
                BouquetId: bouquetId
            });
            liked = true;
        }

        const totalLikes = await Like.count({
            where: { BouquetId: bouquetId }
        });

        await bouquet.update({ totalLikes });

        res.json({
            message: liked ? "Like ajouté !" : "Like supprimé !",
            liked,
            totalLikes
        });
    } catch (erreur) {
        console.error("Erreur Like :", erreur);
        res.status(500).json({
            message: "Erreur lors de la gestion du Like."
        });
    }
};

// ======================================
// 7. LISTE DES UTILISATEURS & NOMBRE DE LIKES
// ======================================
exports.obtenirLikesBouquet = async (req, res) => {
    try {
        const bouquet = await Bouquet.findByPk(req.params.id, {
            include: [{
                model: User,
                as: "utilisateursLikes",
                attributes: ["id", "login", "nomComplet"],
                through: { attributes: [] }
            }]
        });

        if (!bouquet) {
            return res.status(404).json({
                message: "Bouquet introuvable."
            });
        }

        const users = bouquet.utilisateursLikes || [];

        res.json({
            bouquetId: bouquet.id,
            nom: bouquet.nom,
            totalLikes: users.length,
            users
        });
    } catch (erreur) {
        console.error("Erreur récupération likes :", erreur);
        res.status(500).json({
            message: "Erreur lors de la récupération des likes."
        });
    }
};
