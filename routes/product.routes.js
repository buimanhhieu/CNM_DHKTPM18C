const express = require('express');
const router = express.Router();
const db = require('../db/mysql');

// Home
router.get('/', async(req, res) => {
    const { name } = req.query;
    let sql = 'SELECT * FROM products';
    let params = [];
    if (name) {
        sql += ' WHERE name LIKE ?';
        params.push(`%${name}%`);
    }
    const [rows] = await db.query(sql, params);
    res.render('products', {
        products: rows,
        name: name || ''
    });
});

// Add product
router.post('/add', async(req, res) => {
    const { name, price, quantity } = req.body;
    await db.query(
        'INSERT INTO products(name, price, quantity) VALUES (?, ?, ?)', [name, price, quantity]
    );
    res.redirect('/');
});

// delete product
router.post('/delete/:id',
    async(req, res) => {
        const { id } = req.params;
        await db.query(
            'DELETE FROM products where id =?', [id]
        );
        res.redirect('/');
    })

// show edit form
router.get('/edit/:id', async(req, res) => {
    const { id } = req.params;
    const [rows] = await db.query(
        'SELECT * FROM products WHERE id = ?', [id]
    );
    res.render('edit', { product: rows[0] });
});

// update product
router.post('/update/:id', async(req, res) => {
    const { id } = req.params;
    const { name, price, quantity } = req.body;

    await db.query(
        'UPDATE products SET name=?, price=?, quantity=? WHERE id=?', [name, price, quantity, id]
    );
    res.redirect('/');
});


module.exports = router;