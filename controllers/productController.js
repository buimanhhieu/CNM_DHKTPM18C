const productRepository = require("../repository/productRepository");
const multer = require("multer");
const path = require("path");
const fs = require("fs");


const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "public/images/uploads/");
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

const getAllProducts = async (req, res) => {
    try {
        const { name } = req.query;
        let products;
        if (name) {
            products = await productRepository.searchProductsByName(name);
        } else {
            products = await productRepository.getAllProducts();
        }
        res.render("index", { products, searchQuery: name });
    } catch (error) {
        res.status(500).send("Internal Server Error");
    }
};

const getCreateForm = (req, res) => {
    res.render("products", { product: null });
};

const createProduct = async (req, res) => {
    try {
        const { id, name, price } = req.body;
        const url_image = req.file ? `/images/uploads/${req.file.filename}` : "";
        

        
        await productRepository.createProduct({ id, name, price, url_image });
        res.redirect("/products");
    } catch (error) {
        res.status(500).send("Error creating product");
    }
};

const getEditForm = async (req, res) => {
    try {
        const product = await productRepository.getProductById(req.params.id);
        if (!product) {
            return res.status(404).send("Product not found");
        }
        res.render("products", { product });
    } catch (error) {
        res.status(500).send("Error fetching product");
    }
};

const updateProduct = async (req, res) => {
    try {
        const { id, name, price } = req.body;

        
        let url_image = req.body.old_image;
        if (req.file) {
            url_image = `/images/uploads/${req.file.filename}`;
        }
        
        await productRepository.updateProduct(id, { id, name, price, url_image });
        res.redirect("/products");
    } catch (error) {
        res.status(500).send("Error updating product");
    }
};

const deleteProduct = async (req, res) => {
    try {
        await productRepository.deleteProduct(req.params.id);
        res.redirect("/products");
    } catch (error) {
        res.status(500).send("Error deleting product");
    }
};

module.exports = {
    upload,
    getAllProducts,
    getCreateForm,
    createProduct,
    getEditForm,
    updateProduct,
    deleteProduct
};
