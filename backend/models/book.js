const db = require('../database');

db.run(`CREATE TABLE IF NOT EXISTS books (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    author_id INTEGER NOT NULL,
    FOREIGN KEY(author_id) REFERENCES authors(id) ON DELETE CASCADE
)`);

module.exports = {
    getAllBooks: (callback) => {
        db.all(`
            SELECT books.*, authors.name as author_name
            FROM books
            JOIN authors ON books.author_id = authors.id
        `, callback);
    },

    getBookById: (id, callback) => {
        db.get(`
            SELECT books.*, authors.name as author_name
            FROM books
            JOIN authors ON books.author_id = authors.id
            WHERE books.id = ?
        `, [id], callback);
    },

    createBook: (title, author_id, callback) => {
        db.run(
            "INSERT INTO books (title, author_id) VALUES (?, ?)",
            [title, author_id],
            function (err) {
                if (err) return callback(err);
                callback(null, { id: this.lastID, title, author_id });
            }
        );
    },

    updateBook: (id, title, author_id, callback) => {
        db.run(
            "UPDATE books SET title = ?, author_id = ? WHERE id = ?",
            [title, author_id, id],
            function (err) {
                if (err) return callback(err);
                callback(null);
            }
        );
    },

    deleteBook: (id, callback) => {
        db.run("DELETE FROM books WHERE id = ?", [id], callback);
    }
};