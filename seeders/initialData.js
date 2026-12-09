const bcrypt = require("bcrypt");

const {
    Bouquet,
    Fleur,
    User,
    Like
} = require("../models");

async function initialiserDonnees() {
    // ======================================
    // 1. CREER DES UTILISATEURS DE TEST
    // ======================================
    const motDePasse = await bcrypt.hash("123456", 10);

    const [admin] = await User.findOrCreate({
        where: { login: "admin" },
        defaults: {
            login: "admin",
            motDePasse,
            nomComplet: "Administrateur FleurExpress",
            role: "admin"
        }
    });

    const [client1] = await User.findOrCreate({
        where: { login: "amina" },
        defaults: {
            login: "amina",
            motDePasse,
            nomComplet: "Amina Benali",
            role: "client"
        }
    });

    const [employe1] = await User.findOrCreate({
        where: { login: "karim" },
        defaults: {
            login: "karim",
            motDePasse,
            nomComplet: "Karim Mansouri",
            role: "employe"
        }
    });

    // ======================================
    // 2. CREER DES FLEURS
    // ======================================
    const [rose] = await Fleur.findOrCreate({
        where: { nom: "Rose" },
        defaults: {
            description: "Rose rouge naturelle",
            prixUnitaire: 150
        }
    });

    const [tulipe] = await Fleur.findOrCreate({
        where: { nom: "Tulipe" },
        defaults: {
            description: "Tulipe colorée",
            prixUnitaire: 120
        }
    });

    const [lys] = await Fleur.findOrCreate({
        where: { nom: "Lys" },
        defaults: {
            description: "Lys blanc élégant",
            prixUnitaire: 200
        }
    });

    // ======================================
    // 3. CREER DES BOUQUETS
    // ======================================
    const [bouquet1, b1Created] = await Bouquet.findOrCreate({
        where: { nom: "Bouquet de roses" },
        defaults: {
            description: "Des roses rouges pour exprimer vos sentiments.",
            image: "/assets/images/roses.jpg"
        }
    });

    const [bouquet2, b2Created] = await Bouquet.findOrCreate({
        where: { nom: "Bouquet de tulipes" },
        defaults: {
            description: "Des tulipes colorées et pleines de fraîcheur.",
            image: "/assets/images/tulipes.jpg"
        }
    });

    const [bouquet3, b3Created] = await Bouquet.findOrCreate({
        where: { nom: "Bouquet blanc" },
        defaults: {
            description: "Un bouquet élégant et raffiné.",
            image: "/assets/images/blanc.jpg"
        }
    });

    // ======================================
    // 4. ASSOCIER LES FLEURS AUX BOUQUETS
    // ======================================
    if (b1Created) {
        await bouquet1.addFleurs(rose, { through: { nombre: 5 } });
        await bouquet1.addFleurs(lys, { through: { nombre: 2 } });
    }

    if (b2Created) {
        await bouquet2.addFleurs(tulipe, { through: { nombre: 6 } });
    }

    if (b3Created) {
        await bouquet3.addFleurs(lys, { through: { nombre: 4 } });
    }

    // ======================================
    // 5. LIKES INITIAUX (SI VIDE)
    // ======================================
    const nbLikes = await Like.count();
    if (nbLikes === 0) {
        await Like.findOrCreate({
            where: { UserId: admin.id, BouquetId: bouquet1.id }
        });
        await Like.findOrCreate({
            where: { UserId: client1.id, BouquetId: bouquet1.id }
        });
        await Like.findOrCreate({
            where: { UserId: employe1.id, BouquetId: bouquet2.id }
        });

        await bouquet1.update({
            totalLikes: await Like.count({ where: { BouquetId: bouquet1.id } })
        });
        await bouquet2.update({
            totalLikes: await Like.count({ where: { BouquetId: bouquet2.id } })
        });
    }

    console.log("Données de test insérées sans écrasement.");
}

module.exports = initialiserDonnees;
