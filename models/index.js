

const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

// ======================================
// 1. MODELE BOUQUET
// ======================================

const Bouquet = sequelize.define("Bouquet", {
    nom: {
        type: DataTypes.STRING,
        allowNull: false
    },

    description: {
        type: DataTypes.TEXT,
        allowNull: false
    },

    image: {
        type: DataTypes.STRING,
        allowNull: false
    },

    totalLikes: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    }
});

// ======================================
// 2. MODELE FLEUR
// ======================================

const Fleur = sequelize.define("Fleur", {
    nom: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },

    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },

    prixUnitaire: {
        type: DataTypes.FLOAT,
        allowNull: false
    }
});

// ======================================
// 3. MODELE USER
// ======================================

const User = sequelize.define("User", {
    login: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },

    motDePasse: {
        type: DataTypes.STRING,
        allowNull: false
    },

    nomComplet: {
        type: DataTypes.STRING,
        allowNull: false
    },

    role: {
        type: DataTypes.STRING,
        defaultValue: "employe"
    }
});

// ======================================
// 4. COMPOSITION BOUQUET / FLEUR
// ======================================

const BouquetFleur = sequelize.define("BouquetFleur", {
    nombre: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
        validate: {
            min: 1
        }
    }
});

Bouquet.belongsToMany(Fleur, {
    through: BouquetFleur,
    as: "fleurs"
});

Fleur.belongsToMany(Bouquet, {
    through: BouquetFleur,
    as: "bouquets"
});

// ======================================
// 5. LIKES : USER / BOUQUET
// ======================================

const Like = sequelize.define("Like", {
    UserId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },

    BouquetId: {
        type: DataTypes.INTEGER,
        allowNull: false
    }
}, {
    indexes: [
        {
            unique: true,
            fields: ["UserId", "BouquetId"]
        }
    ]
});

User.belongsToMany(Bouquet, {
    through: Like,
    as: "bouquetsLikes"
});

Bouquet.belongsToMany(User, {
    through: Like,
    as: "utilisateursLikes"
});

// ======================================
// 6. TRANSACTION
// ======================================

const Transaction = sequelize.define("Transaction", {
    date: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }
});

// Un utilisateur effectue plusieurs transactions
User.hasMany(Transaction);
Transaction.belongsTo(User);

// ======================================
// 7. TRANSACTION / BOUQUET
// ======================================

const TransactionBouquet = sequelize.define("TransactionBouquet", {
    nombre: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
        validate: {
            min: 1
        }
    },

    prixUnitaire: {
        type: DataTypes.FLOAT,
        allowNull: false
    }
});

Transaction.belongsToMany(Bouquet, {
    through: TransactionBouquet,
    as: "bouquets"
});

Bouquet.belongsToMany(Transaction, {
    through: TransactionBouquet,
    as: "transactions"
});

// ======================================
// 8. BROUILLONS DE CONFECTION
// ======================================

const Brouillon = sequelize.define("Brouillon", {
    donnees: {
        type: DataTypes.JSON,
        allowNull: false
    }
});

// Un utilisateur peut avoir plusieurs brouillons
User.hasMany(Brouillon);
Brouillon.belongsTo(User);

// ======================================
// 9. EXPORTATION DES MODELES
// ======================================

module.exports = {
    sequelize,
    Bouquet,
    Fleur,
    User,
    BouquetFleur,
    Like,
    Transaction,
    TransactionBouquet,
    Brouillon
};
