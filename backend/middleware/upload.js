const path = require("path");
const fs = require("fs");
const multer = require("multer");

const uploadDir = path.join(__dirname, "..", "public", "uploads");
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const extensions = {
            "image/jpeg": ".jpg",
            "image/png": ".png",
            "image/webp": ".webp",
            "image/gif": ".gif"
        };
        const extension = extensions[file.mimetype] || path.extname(file.originalname) || ".jpg";
        cb(null, "bouquet-" + Date.now() + extension);
    }
});

const upload = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        const types = [
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/gif"
        ];
        if (types.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error("Format d'image non autorisé."));
        }
    }
});

module.exports = upload;
