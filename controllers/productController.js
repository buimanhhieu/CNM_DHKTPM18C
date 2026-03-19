const Product = require("../models/productModel");
const fs = require("fs");
const path = require("path");

function tryDeleteLocalImage(imagePath) {
    if (!imagePath || typeof imagePath !== "string") return;
    if (!imagePath.startsWith("/uploads/")) return;
    const absolute = path.join(process.cwd(), "public", imagePath);
    try {
        if (fs.existsSync(absolute)) fs.unlinkSync(absolute);
    } catch (err) {
        console.error("Failed to delete local image:", err.message);
    }
}

function setFlash(req, type, message) {
    if (!req.session) return;
    req.session.flash = { type, message };
}

function normalizeProductInput(body) {
    const name = (body && body.name) ? body.name.trim() : "";
    const price = body && body.price ? Number(body.price) : 0;
    const quantity = body && body.quantity ? Number(body.quantity) : 0;

    return { name, price, quantity };
}

function validateProductInput(input, { requireImage }) {
    const errors = [];

    if (!input.name) errors.push("Name is required");
    if (!Number.isFinite(input.price)) errors.push("Price must be a number");
    if (input.price < 0) errors.push("Price must be >= 0");
    if (!Number.isFinite(input.quantity)) errors.push("Quantity must be a number");
    if (input.quantity < 0) errors.push("Quantity must be >= 0");
    if (!Number.isInteger(input.quantity)) errors.push("Quantity must be an integer");
    if (requireImage) errors.push("Image is required");

    return errors;
}

exports.index = async(req, res) => {
    const keyword = req.query.keyword;
    let products = [];

    try {
        products = keyword ? await Product.search(keyword) : await Product.getAll();
        res.render("index", { products });
    } catch (err) {
        setFlash(req, "error", err.message || "Failed to load products");
        res.render("index", { products: [] });
    }
};

exports.showAdd = (req, res) => {
    res.render("product-form", {
        title: "Add Product",
        action: "/add",
        button: "Add",
        product: null,
        errors: []
    });
};

exports.add = async(req, res) => {
    const input = normalizeProductInput(req.body);
    const imagePath = req.file ? `/uploads/${req.file.filename}` : "";

    const errors = validateProductInput(input, { requireImage: !imagePath });
    if (errors.length) {
        if (imagePath) tryDeleteLocalImage(imagePath);
        return res.status(400).render("product-form", {
            title: "Add Product",
            action: "/add",
            button: "Add",
            product: {...input, image: "" },
            errors
        });
    }

    try {
        await Product.create({...input, image: imagePath });
        setFlash(req, "success", "Added product successfully");
        res.redirect("/");
    } catch (err) {
        if (imagePath) tryDeleteLocalImage(imagePath);
        setFlash(req, "error", err.message || "Add product failed");
        res.redirect("/add");
    }
};

exports.showEdit = async(req, res) => {
    const id = req.params.id;

    try {
        const product = await Product.getById(id);
        if (!product) {
            setFlash(req, "error", "Product not found");
            return res.redirect("/");
        }

        res.render("product-form", {
            title: "Edit Product",
            action: "/edit/" + id,
            button: "Update",
            product,
            errors: []
        });
    } catch (err) {
        setFlash(req, "error", err.message || "Failed to load product");
        res.redirect("/");
    }
};

exports.update = async(req, res) => {
    const id = req.params.id;
    const input = normalizeProductInput(req.body);
    const newImagePath = req.file ? `/uploads/${req.file.filename}` : "";

    try {
        const old = await Product.getById(id);
        if (!old) {
            if (newImagePath) tryDeleteLocalImage(newImagePath);
            setFlash(req, "error", "Product not found");
            return res.redirect("/");
        }

        const errors = validateProductInput(input, { requireImage: false });
        if (errors.length) {
            if (newImagePath) tryDeleteLocalImage(newImagePath);
            return res.status(400).render("product-form", {
                title: "Edit Product",
                action: "/edit/" + id,
                button: "Update",
                product: {...old, ...input },
                errors
            });
        }

        const finalImage = newImagePath || old.image;

        await Product.update({ id, ...input, image: finalImage });

        if (newImagePath && old.image && old.image !== newImagePath) {
            tryDeleteLocalImage(old.image);
        }

        setFlash(req, "success", "Updated product successfully");
        res.redirect("/");
    } catch (err) {
        if (newImagePath) tryDeleteLocalImage(newImagePath);
        setFlash(req, "error", err.message || "Update product failed");
        res.redirect("/edit/" + id);
    }
};

exports.delete = async(req, res) => {
    const id = req.params.id;

    try {
        const old = await Product.getById(id);
        if (!old) {
            setFlash(req, "error", "Product not found");
            return res.redirect("/");
        }

        await Product.delete(id);
        tryDeleteLocalImage(old.image);

        setFlash(req, "success", "Deleted product successfully");
        res.redirect("/");
    } catch (err) {
        setFlash(req, "error", err.message || "Delete product failed");
        res.redirect("/");
    }
};

exports.detail = async(req, res) => {
    const id = req.params.id;

    try {
        const product = await Product.getById(id);
        if (!product) {
            setFlash(req, "error", "Product not found");
            return res.redirect("/");
        }
        res.render("product-detail", { product });
    } catch (err) {
        setFlash(req, "error", err.message || "Failed to load product detail");
        res.redirect("/");
    }
};