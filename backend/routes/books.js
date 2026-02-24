const express = require("express");
const router = express.Router();
const db = require("../models/book");

// GET wszystkie książki
router.get("/", (req, res, next) => {
    db.getAllBooks((err, books) => {
        if (err) return next(err);
        res.json(books);
    });
});

// GET jedna książka
router.get("/:id", (req, res, next) => {
    const id = req.params.id;

    db.getBookById(id, (err, book) => {
        if (err) return next(err);
        if (!book) {
            return res.status(404).json({ message: "Nie znaleziono książki" });
        }
        res.json(book);
    });
});

// POST dodawanie książki
router.post("/", (req, res, next) => {
    const { title, author_id } = req.body;

    // WALIDACJA
    if (!title || title.length < 2) {
        return res.status(400).json({ message: "Tytuł musi mieć minimum 2 znaki" });
    }

    if (!author_id) {
        return res.status(400).json({ message: "Autor jest wymagany" });
    }

    db.createBook(title, author_id, (err, book) => {
        if (err) return next(err);
        res.status(201).json(book);
    });
});

// PUT edycja książki
router.put("/:id", (req, res, next) => {
    const id = req.params.id;
    const { title, author_id } = req.body;

    if (!title || title.length < 2) {
        return res.status(400).json({ message: "Tytuł musi mieć minimum 2 znaki" });
    }

    if (!author_id) {
        return res.status(400).json({ message: "Autor jest wymagany" });
    }

    db.updateBook(id, title, author_id, (err) => {
        if (err) return next(err);
        res.json({ message: "Książka zaktualizowana" });
    });
});

// DELETE książki
router.delete("/:id", (req, res, next) => {
    const id = req.params.id;

    db.deleteBook(id, (err) => {
        if (err) return next(err);
        res.json({ message: "Książka usunięta" });
    });
});

module.exports = router;