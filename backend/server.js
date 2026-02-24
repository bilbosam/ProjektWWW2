require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 3000;

const booksRoutes = require('./routes/books');
const authorsRoutes = require('./routes/authors');

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

app.use('/api/books', booksRoutes);
app.use('/api/authors', authorsRoutes);

// Middleware do obsługi błędów
app.use((err, req, res, next) => {
    console.error(err.stack);

    res.status(err.status || 500).json({
        message: err.message || "Wystąpił błąd serwera",
    });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));