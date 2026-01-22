const express = require("express");
const multer = require("multer");
const controller = require("../controllers/product.controller");

const upload = multer({ dest: "uploads/" });
const router = express.Router();

router.get("/", controller.list);
router.get("/add", controller.add);
router.post("/add", upload.single("image"), controller.add);
router.get("/edit/:id", controller.edit);
router.post("/edit/:id", controller.edit);
router.get("/delete/:id", controller.remove);

module.exports = router;

