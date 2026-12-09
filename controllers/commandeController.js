const {
    sequelize,
    Bouquet,
    Fleur,
    User,
    Transaction,
    TransactionBouquet
} = require("../models");

function formaterTransactions(transactions) {
    return transactions.map((tx) => {
        const plain = tx.toJSON();
        let montantTotal = 0;

        const bouquets = (plain.bouquets || []).map((b) => {
            const quantite = Number(b.TransactionBouquet?.nombre || 0);
            const prixUnitaire = Number(b.TransactionBouquet?.prixUnitaire || 0);
            const sousTotal = quantite * prixUnitaire;
            montantTotal += sousTotal;

            return {
                id: b.id,
                nom: b.nom,
                image: b.image,
                quantite,
                prixUnitaire,
                sousTotal
            };
        });

        return {
            id: plain.id,
            date: plain.date,
            user: plain.User || null,
            bouquets,
            montantTotal
        };
    });
}

// ======================================
// 1. VALIDER UN ACHAT / PANIER
// ======================================
exports.creerCommande = async (req, res) => {
    let transaction;

    try {
        const items = req.body.bouquets || req.body.items;

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                message: "Votre panier est vide."
            });
        }

        transaction = await sequelize.transaction();

        const nouvelleTransaction = await Transaction.create({
            UserId: req.user.id,
            date: new Date()
        }, { transaction });

        let montantTotal = 0;
        const details = [];

        for (const item of items) {
            const bouquetId = Number(item.bouquetId || item.id);
            const quantite = Number(item.quantite || item.nombre || 1);

            if (!Number.isInteger(bouquetId) || bouquetId <= 0 || !Number.isInteger(quantite) || quantite <= 0) {
                throw new Error("Bouquet ou quantité invalide dans le panier.");
            }

            const bouquet = await Bouquet.findByPk(bouquetId, {
                include: [{
                    model: Fleur,
                    as: "fleurs",
                    through: { attributes: ["nombre"] }
                }],
                transaction
            });

            if (!bouquet) {
                throw new Error(`Le bouquet #${bouquetId} est introuvable.`);
            }

            let prixUnitaire = 0;
            (bouquet.fleurs || []).forEach((fleur) => {
                prixUnitaire +=
                    Number(fleur.prixUnitaire) *
                    Number(fleur.BouquetFleur ? fleur.BouquetFleur.nombre : 0);
            });

            await TransactionBouquet.create({
                TransactionId: nouvelleTransaction.id,
                BouquetId: bouquet.id,
                nombre: quantite,
                prixUnitaire
            }, { transaction });

            montantTotal += prixUnitaire * quantite;
            details.push({
                bouquetId: bouquet.id,
                nom: bouquet.nom,
                quantite,
                prixUnitaire,
                sousTotal: prixUnitaire * quantite
            });
        }

        await transaction.commit();

        res.status(201).json({
            message: "Commande validée avec succès !",
            transaction: {
                id: nouvelleTransaction.id,
                date: nouvelleTransaction.date,
                userId: req.user.id,
                montantTotal,
                bouquets: details
            }
        });
    } catch (erreur) {
        if (transaction) {
            await transaction.rollback();
        }
        console.error("Erreur validation panier :", erreur);
        res.status(400).json({
            message: erreur.message || "Erreur lors de la validation du panier."
        });
    }
};

// ======================================
// 2. LISTER LES COMMANDES DE L'UTILISATEUR
// ======================================
exports.listerMesCommandes = async (req, res) => {
    try {
        const transactions = await Transaction.findAll({
            where: { UserId: req.user.id },
            include: [{
                model: Bouquet,
                as: "bouquets",
                attributes: ["id", "nom", "image"],
                through: { attributes: ["nombre", "prixUnitaire"] }
            }],
            order: [["date", "DESC"]]
        });

        res.json(formaterTransactions(transactions));
    } catch (erreur) {
        console.error("Erreur récupération commandes :", erreur);
        res.status(500).json({
            message: "Erreur lors de la récupération de vos commandes."
        });
    }
};

// ======================================
// 3. LISTER TOUTES LES COMMANDES (ADMIN / EMPLOYE)
// ======================================
exports.listerToutesCommandes = async (req, res) => {
    try {
        const transactions = await Transaction.findAll({
            include: [
                {
                    model: User,
                    attributes: ["id", "login", "nomComplet", "role"]
                },
                {
                    model: Bouquet,
                    as: "bouquets",
                    attributes: ["id", "nom", "image"],
                    through: { attributes: ["nombre", "prixUnitaire"] }
                }
            ],
            order: [["date", "DESC"]]
        });

        res.json(formaterTransactions(transactions));
    } catch (erreur) {
        console.error("Erreur récupération toutes commandes :", erreur);
        res.status(500).json({
            message: "Erreur lors de la récupération des commandes."
        });
    }
};
