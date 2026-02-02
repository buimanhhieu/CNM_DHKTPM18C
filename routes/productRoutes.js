const express = require("express");
const router = express.Router();
const productController = require("../controllers/productController");

router.get("/", productController.getAllProducts);
router.get("/new", productController.getCreateForm);
router.post("/", productController.upload.single("image"), productController.createProduct);
router.get("/edit/:id", productController.getEditForm);
router.post("/update", productController.upload.single("image"), productController.updateProduct);
router.post("/delete/:id", productController.deleteProduct);

module.exports = router;
