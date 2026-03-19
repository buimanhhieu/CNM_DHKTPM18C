require('dotenv').config()
const express = require("express");
const bodyParser = require("body-parser");
const session = require("express-session");

const app = express();

app.set("view engine", "ejs");

app.use(bodyParser.urlencoded({ extended: true }));

app.use(
    session({
        secret: process.env.SESSION_SECRET || "local-dev-secret",
        resave: false,
        saveUninitialized: false
    })
);

app.use((req, res, next) => {
    res.locals.flash = req.session.flash || null;
    delete req.session.flash;
    next();
});

app.use(express.static("public"));

const productRoutes = require("./routes/productRoutes");

app.use("/", productRoutes);

app.use((err, req, res, next) => {
    if (!err) return next();

    req.session.flash = {
        type: "error",
        message: err.message || "Something went wrong"
    };
    const back = req.get("Referer") || "/";
    res.redirect(back);
});

const PORT = 3000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});