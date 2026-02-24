const db = require('../database');

db.run(`CREATE TABLE IF NOT EXISTS authors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL
)`);

module.exports = {
    getAllAuthors: (callback) => {
        db.all("SELECT * FROM authors", callback);
    },

    createAuthor: (name, callback) => {
        db.run(
            "INSERT INTO authors (name) VALUES (?)",
            [name],
            function (err) {
                callback(err, { id: this.lastID, name });
            }
        );
    }
};