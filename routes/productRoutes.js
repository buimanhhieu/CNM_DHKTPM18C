const express = require("express");
const router = express.Router();

const multer = require("multer");
const path = require("path");
const fs = require("fs");

const productController = require("../controllers/productController");

const uploadDir = path.join(process.cwd(), "public", "uploads");
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: function(req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function(req, file, cb) {
        const safeOriginal = (file.originalname || "image").replace(/[^\w.\-]+/g, "_");
        cb(null, Date.now() + "-" + safeOriginal);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 2 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (!file.mimetype || !file.mimetype.startsWith("image/")) {
            return cb(new Error("Only image files are allowed"));
        }
        cb(null, true);
    }
});

router.get("/", productController.index);

router.get("/detail/:id", productController.detail);

router.get("/add", productController.showAdd);
router.post("/add", upload.single("image"), productController.add);

router.get("/edit/:id", productController.showEdit);
router.post("/edit/:id", upload.single("image"), productController.update);

router.get("/delete/:id", productController.delete);

module.exports = router;