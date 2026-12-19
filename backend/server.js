const express = require("express");
const path = require("path");
const fs = require("fs");
const cors = require("cors");
const multer = require("multer");
const session = require("express-session");
const bcrypt = require("bcrypt");

// ======================================
// 1. IMPORTER LES MODELES SEQUELIZE
// ======================================

const {
    sequelize,
    User,
    Brouillon
} = require("./models");

const initialiserDonnees = require("./seeders/initialData");
const { lireFleurs, calculerPrixTotal } = require("./utils/bouquetUtils");
const bouquetRoutes = require("./routes/bouquetRoutes");
const fleurRoutes = require("./routes/fleurRoutes");
const userRoutes = require("./routes/userRoutes");
const commandeRoutes = require("./routes/commandeRoutes");
const {
    JWT_COOKIE_NAME,
    JWT_COOKIE_MAX_AGE,
    getCookieOptions,
    signToken,
    revokeToken,
    extractBearerToken,
    extractCookieToken,
    optionalAuth
} = require("./middleware/authJwt");

const server = express();
const PORT = process.env.PORT || 5000;

// Faire confiance au proxy HTTPS (Render, etc.)
server.set("trust proxy", 1);

// ======================================
// 2. CONFIGURATION GENERALE
// ======================================

server.use(cors({
    origin: true,
    credentials: true
}));
server.use(express.json());
server.use(express.urlencoded({ extended: true }));

server.use(session({
    secret: "fleur-express-secret-2026",
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 24 * 60 * 60 * 1000,
        httpOnly: true
    }
}));

// Fichiers statiques
server.use("/assets", express.static(path.join(__dirname, "public")));

server.use(
    "/css",
    express.static(path.join(__dirname, "../node_modules/bootstrap/dist/css"))
);

server.use(
    "/js",
    express.static(path.join(__dirname, "../node_modules/bootstrap/dist/js"))
);

const distDir = path.join(__dirname, "../frontend/dist");
if (fs.existsSync(distDir)) {
    server.use(express.static(distDir));
}

// ======================================
// 3. MIDDLEWARE UTILITAIRE
// ======================================

function verifierConnexion(req, res, next) {
    optionalAuth(req, res, () => {
        if (req.user && req.user.id) {
            req.session.userId = req.user.id;
            return next();
        }
        if (!req.session.userId) {
            return res.status(401).json({
                message: "Veuillez vous connecter."
            });
        }
        next();
    });
}

// ======================================
// 4. ROUTES DES PAGES
// ======================================

server.get("/", (req, res) => {
    const reactIndex = path.join(distDir, "index.html");
    if (fs.existsSync(reactIndex)) {
        return res.sendFile(reactIndex);
    }
    res.sendFile(path.join(__dirname, "views", "index.html"));
});

server.get("/tp2-bootstrap", (req, res) => {
    res.sendFile(
        path.join(__dirname, "views", "tp2-bootstrap.html")
    );
});

server.get("/tp2-tailwind", (req, res) => {
    res.sendFile(
        path.join(__dirname, "views", "tp2-tailwind.html")
    );
});

// ======================================
// 5. ROUTES API (ROUTER & CONTROLEURS)
// ======================================

server.use("/api/bouquets", bouquetRoutes);
server.use("/api/fleurs", fleurRoutes);
server.use("/fleurs", fleurRoutes);
server.use("/api/user", userRoutes);
server.use("/api/commandes", commandeRoutes);
server.use("/api/panier", commandeRoutes);

// ======================================
// 6. BROUILLONS (SESSION EXERCICE 1)
// ======================================

server.post(
    "/api/brouillons",
    verifierConnexion,
    async (req, res) => {
        try {
            const { nom, description } = req.body;
            const fleurs = lireFleurs(req.body.fleurs);

            if (!nom || !description) {
                return res.status(400).json({
                    message: "Le nom et la description sont obligatoires."
                });
            }

            if (fleurs.length === 0) {
                return res.status(400).json({
                    message: "Ajoutez au moins une fleur."
                });
            }

            const prixTotal = await calculerPrixTotal(fleurs);

            const donnees = {
                nom: nom.trim(),
                description: description.trim(),
                fleurs,
                prixTotal
            };

            let brouillon;

            if (req.body.id) {
                brouillon = await Brouillon.findOne({
                    where: {
                        id: req.body.id,
                        UserId: req.session.userId
                    }
                });
            }

            if (brouillon) {
                await brouillon.update({ donnees });
            } else {
                brouillon = await Brouillon.create({
                    donnees,
                    UserId: req.session.userId
                });
            }

            res.status(201).json({
                message: "Brouillon sauvegardé avec succès.",
                brouillon: {
                    id: brouillon.id,
                    donnees: brouillon.donnees
                }
            });
        } catch (erreur) {
            console.error("Erreur sauvegarde brouillon :", erreur);
            res.status(500).json({
                message: erreur.message || "Erreur de sauvegarde du brouillon."
            });
        }
    }
);

server.get(
    "/api/brouillons",
    verifierConnexion,
    async (req, res) => {
        try {
            const brouillons = await Brouillon.findAll({
                where: {
                    UserId: req.session.userId
                },
                order: [["updatedAt", "DESC"]]
            });

            res.json({ brouillons });
        } catch (erreur) {
            console.error("Erreur récupération brouillons :", erreur);
            res.status(500).json({
                message: "Impossible de récupérer les brouillons."
            });
        }
    }
);

server.get(
    "/api/brouillons/:id",
    verifierConnexion,
    async (req, res) => {
        try {
            const brouillon = await Brouillon.findOne({
                where: {
                    id: req.params.id,
                    UserId: req.session.userId
                }
            });

            if (!brouillon) {
                return res.status(404).json({
                    message: "Brouillon introuvable."
                });
            }

            res.json({ brouillon });
        } catch (erreur) {
            console.error("Erreur reprise brouillon :", erreur);
            res.status(500).json({
                message: "Erreur lors de la récupération du brouillon."
            });
        }
    }
);

// ======================================
// 7. CONNEXION / SESSION / DECONNEXION
// ======================================

server.post("/api/login", async (req, res) => {
    try {
        const { login, motDePasse } = req.body;

        if (!login || !motDePasse) {
            return res.status(400).json({
                message: "Veuillez remplir tous les champs."
            });
        }

        const utilisateur = await User.findOne({
            where: { login }
        });

        if (!utilisateur) {
            return res.status(401).json({
                message: "Login ou mot de passe incorrect."
            });
        }

        const motDePasseCorrect = await bcrypt.compare(
            motDePasse,
            utilisateur.motDePasse
        );

        if (!motDePasseCorrect) {
            return res.status(401).json({
                message: "Login ou mot de passe incorrect."
            });
        }

        req.session.regenerate((erreur) => {
            if (erreur) {
                return res.status(500).json({
                    message: "Impossible de créer la session."
                });
            }

            req.session.userId = utilisateur.id;

            req.session.save((erreurSauvegarde) => {
                if (erreurSauvegarde) {
                    return res.status(500).json({
                        message: "Impossible de sauvegarder la session."
                    });
                }

                const token = signToken(utilisateur);
                res.cookie(JWT_COOKIE_NAME, token, {
                    ...getCookieOptions(),
                    maxAge: JWT_COOKIE_MAX_AGE
                });

                res.json({
                    message: "Connexion réussie !",
                    token,
                    user: {
                        id: utilisateur.id,
                        login: utilisateur.login,
                        nomComplet: utilisateur.nomComplet,
                        role: utilisateur.role
                    }
                });
            });
        });
    } catch (erreur) {
        console.error("Erreur connexion :", erreur);
        res.status(500).json({
            message: "Erreur lors de la connexion."
        });
    }
});

server.get("/api/session", async (req, res) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({ connecte: false });
        }

        const utilisateur = await User.findByPk(req.session.userId);

        if (!utilisateur) {
            return res.status(401).json({ connecte: false });
        }

        res.json({
            connecte: true,
            user: {
                id: utilisateur.id,
                login: utilisateur.login,
                nomComplet: utilisateur.nomComplet,
                role: utilisateur.role
            }
        });
    } catch (erreur) {
        console.error("Erreur session :", erreur);
        res.status(500).json({
            message: "Erreur de vérification de session."
        });
    }
});

server.post("/api/logout", (req, res) => {
    const bearerToken = extractBearerToken(req);
    const cookieToken = extractCookieToken(req);
    if (bearerToken) {
        revokeToken(bearerToken);
    }
    if (cookieToken && cookieToken !== bearerToken) {
        revokeToken(cookieToken);
    }
    res.clearCookie(JWT_COOKIE_NAME, getCookieOptions());

    req.session.destroy((erreur) => {
        if (erreur) {
            return res.status(500).json({
                message: "Erreur lors de la déconnexion."
            });
        }

        res.clearCookie("connect.sid");
        res.json({ message: "Déconnexion réussie." });
    });
});

// ======================================
// 8. GESTION DES ERREURS
// ======================================

server.use((erreur, req, res, next) => {
    console.error("Erreur :", erreur.message);

    if (erreur instanceof multer.MulterError) {
        if (erreur.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({
                message: "La photo ne doit pas dépasser 5 Mo."
            });
        }
        return res.status(400).json({
            message: "Erreur lors de l'envoi de la photo."
        });
    }

    res.status(400).json({
        message: erreur.message || "Une erreur est survenue."
    });
});

// ======================================
// 9. DEMARRER LE SERVEUR
// ======================================

async function demarrerServeur() {
    try {
        await sequelize.authenticate();
        console.log("Connexion à SQLite réussie !");

        await sequelize.sync();
        console.log("Tables créées ou déjà existantes !");

        await initialiserDonnees();

        server.listen(PORT, () => {
            console.log("----------------------------------");
            console.log("FleurExpress est démarré !");
            console.log(`http://localhost:${PORT}`);
            console.log(`http://localhost:${PORT}/tp2-bootstrap`);
            console.log("----------------------------------");
        });
    } catch (erreur) {
        console.error("Erreur au démarrage :", erreur);
    }
}

demarrerServeur();
