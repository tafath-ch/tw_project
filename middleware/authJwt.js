const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "fleur-express-jwt-secret-2026";
const JWT_EXPIRES_IN = "1h";
const JWT_COOKIE_NAME = "token";
const JWT_COOKIE_MAX_AGE = 60 * 60 * 1000; // 1 heure

// Ensemble des tokens révoqués lors du logout
const revokedTokens = new Set();

function getCookieOptions() {
    return {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/"
    };
}

function parseCookieHeader(cookieHeader) {
    const cookies = {};
    if (!cookieHeader || typeof cookieHeader !== "string") {
        return cookies;
    }

    cookieHeader.split(";").forEach((pair) => {
        const separatorIndex = pair.indexOf("=");
        if (separatorIndex === -1) return;
        const key = pair.slice(0, separatorIndex).trim();
        const rawValue = pair.slice(separatorIndex + 1).trim();
        if (!key) return;
        try {
            cookies[key] = decodeURIComponent(rawValue);
        } catch {
            cookies[key] = rawValue;
        }
    });

    return cookies;
}

function extractCookieToken(req) {
    if (req.cookies && req.cookies[JWT_COOKIE_NAME]) {
        return req.cookies[JWT_COOKIE_NAME];
    }
    const cookies = parseCookieHeader(req.headers.cookie);
    return cookies[JWT_COOKIE_NAME] || null;
}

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

/**
 * Extrait le JWT soit depuis l'en-tête Authorization (Bearer), soit depuis le cookie httpOnly.
 */
function extractToken(req) {
    return extractBearerToken(req) || extractCookieToken(req);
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
        { expiresIn: JWT_EXPIRES_IN }
    );
}

function revokeToken(token) {
    if (token) {
        revokedTokens.add(token);
    }
}

/**
 * Attache req.user si un JWT valide (et non révoqué) est fourni
 * via le cookie httpOnly ou l'en-tête Authorization, sinon req.user = null.
 */
function optionalAuth(req, res, next) {
    const token = extractToken(req);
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
 * Exige un JWT valide dans le cookie httpOnly ou l'en-tête Authorization.
 */
function requireAuth(req, res, next) {
    const token = extractToken(req);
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
    JWT_COOKIE_NAME,
    JWT_COOKIE_MAX_AGE,
    getCookieOptions,
    extractBearerToken,
    extractCookieToken,
    extractToken,
    signToken,
    revokeToken,
    optionalAuth,
    requireAuth,
    requireRole
};
