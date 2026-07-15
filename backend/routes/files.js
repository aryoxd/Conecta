const express = require('express');
const db = require('../database');

const router = express.Router();

router.get('/', (req, res) => {
    db.all(`SELECT * FROM files ORDER BY uploadedAt DESC`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        res.json(rows);
    });
});

module.exports = router;
