const express = require('express');
const router = express.Router();

const upload = require('../middleware/upload');
const productController = require('../controllers/productController');

router.get('/', productController.getProductsPage);
router.post('/upload', upload.single('image'), productController.uploadProductImage);

module.exports = router;

