const express = require('express');
const router = express.Router();
const db = require('../models/author');

// GET all authors
router.get('/', (req, res) => {
    db.all('SELECT * FROM authors', [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// POST new author
router.post('/', (req, res) => {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: 'Name required' });
    db.run('INSERT INTO authors(name) VALUES(?)', [name], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID, name });
    });
});
router.delete('/:id', (req, res) => {
    const { id } = req.params;
    const dbBooks = require('../models/book');

    dbBooks.all('SELECT * FROM books WHERE author_id = ?', [id], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        if (rows.length > 0) {
            return res.status(400).json({ error: 'Nie można usunąć autora z istniejącymi książkami' });
        }

        db.run('DELETE FROM authors WHERE id = ?', [id], function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ deleted: this.changes });
        });
    });
});
module.exports = router;