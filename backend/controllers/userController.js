const bcrypt = require("bcrypt");
const { User, Bouquet, Like } = require("../models");
const {
    JWT_COOKIE_NAME,
    JWT_COOKIE_MAX_AGE,
    getCookieOptions,
    signToken,
    revokeToken,
    extractBearerToken,
    extractCookieToken
} = require("../middleware/authJwt");

// ======================================
// 1. AUTHENTIFICATION (POST /api/user)
// ======================================
exports.login = async (req, res) => {
    try {
        const login = req.body.login;
        const password = req.body.password || req.body.motDePasse;

        if (!login || !password) {
            return res.status(400).json({
                message: "Veuillez saisir votre login et votre mot de passe."
            });
        }

        const utilisateur = await User.findOne({
            where: { login: login.trim() }
        });

        if (!utilisateur) {
            return res.status(401).json({
                message: "Login ou mot de passe incorrect."
            });
        }

        const motDePasseCorrect = await bcrypt.compare(
            password,
            utilisateur.motDePasse
        );

        if (!motDePasseCorrect) {
            return res.status(401).json({
                message: "Login ou mot de passe incorrect."
            });
        }

        const token = signToken(utilisateur);

        // Placer le JWT dans un cookie httpOnly valable 1 heure
        res.cookie(JWT_COOKIE_NAME, token, {
            ...getCookieOptions(),
            maxAge: JWT_COOKIE_MAX_AGE
        });

        // Récupérer le nombre de likes de chaque bouquet (uniquement si authentifié)
        const bouquets = await Bouquet.findAll({ attributes: ["id", "nom"] });
        const bouquetsLikes = await Promise.all(
            bouquets.map(async (b) => ({
                bouquetId: b.id,
                totalLikes: await Like.count({ where: { BouquetId: b.id } })
            }))
        );

        if (req.session) {
            req.session.userId = utilisateur.id;
        }

        res.json({
            authenticated: true,
            message: "Connexion réussie !",
            token,
            user: {
                id: utilisateur.id,
                login: utilisateur.login,
                nomComplet: utilisateur.nomComplet,
                role: utilisateur.role
            },
            bouquetsLikes
        });
    } catch (erreur) {
        console.error("Erreur authentification user :", erreur);
        res.status(500).json({
            message: "Erreur lors de l'authentification."
        });
    }
};

// ======================================
// 2. UTILISATEUR COURANT (GET /api/user/me)
// ======================================
exports.me = async (req, res) => {
    try {
        const utilisateur = await User.findByPk(req.user.id, {
            attributes: ["id", "login", "nomComplet", "role"]
        });

        if (!utilisateur) {
            return res.status(404).json({
                message: "Utilisateur introuvable."
            });
        }

        res.json({
            authenticated: true,
            user: utilisateur
        });
    } catch (erreur) {
        console.error("Erreur profil user :", erreur);
        res.status(500).json({
            message: "Erreur lors de la récupération du profil."
        });
    }
};

// ======================================
// 3. DECONNEXION (POST /api/user/logout)
// ======================================
exports.logout = (req, res) => {
    const bearerToken = extractBearerToken(req);
    const cookieToken = extractCookieToken(req);

    if (bearerToken) {
        revokeToken(bearerToken);
    }
    if (cookieToken && cookieToken !== bearerToken) {
        revokeToken(cookieToken);
    }

    res.clearCookie(JWT_COOKIE_NAME, getCookieOptions());

    if (req.session) {
        req.session.destroy(() => {
            res.clearCookie("connect.sid");
            res.json({
                authenticated: false,
                message: "Déconnexion réussie."
            });
        });
        return;
    }

    res.json({
        authenticated: false,
        message: "Déconnexion réussie."
    });
};
