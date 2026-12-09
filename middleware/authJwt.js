const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "fleur-express-jwt-secret-2026";

// Ensemble des tokens révoqués lors du logout
const revokedTokens = new Set();

function extractBearerToken(req) {
    const authHeader = req.headers.authorization || req.headers.Authorization;
    if (!authHeader || typeof authHeader !== "string") {
        return null;
    }
    const parts = authHeader.split(" ");
    if (parts.length !== 2 || parts[0].toLowerCase() !== "bearer") {
        return null;
    }
    return parts[1].trim() || null;
}

function signToken(user) {
    return jwt.sign(
        {
            id: user.id,
            login: user.login,
            nomComplet: user.nomComplet,
            role: user.role
        },
        JWT_SECRET,
        { expiresIn: "24h" }
    );
}

function revokeToken(token) {
    if (token) {
        revokedTokens.add(token);
    }
}

/**
 * Attache req.user si un JWT valide (et non révoqué) est fourni, sinon req.user = null.
 */
function optionalAuth(req, res, next) {
    const token = extractBearerToken(req);
    if (!token || revokedTokens.has(token)) {
        req.user = null;
        return next();
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        req.token = token;
    } catch {
        req.user = null;
    }

    next();
}

/**
 * Exige un JWT valide dans l'en-tête Authorization.
 */
function requireAuth(req, res, next) {
    const token = extractBearerToken(req);
    if (!token) {
        return res.status(401).json({
            message: "Authentification requise : jeton JWT manquant."
        });
    }

    if (revokedTokens.has(token)) {
        return res.status(401).json({
            message: "Session expirée ou déconnectée. Veuillez vous reconnecter."
        });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        req.token = token;
        next();
    } catch {
        return res.status(401).json({
            message: "Jeton JWT invalide ou expiré."
        });
    }
}

/**
 * Vérifie que l'utilisateur authentifié possède l'un des rôles autorisés.
 */
function requireRole(...roles) {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                message: "Authentification requise."
            });
        }
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                message: "Accès refusé : rôle insuffisant."
            });
        }
        next();
    };
}

module.exports = {
    extractBearerToken,
    signToken,
    revokeToken,
    optionalAuth,
    requireAuth,
    requireRole
};
