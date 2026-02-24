document.addEventListener('DOMContentLoaded', () => {
    const pathname = window.location.pathname;

    if (pathname.endsWith('index.html') || pathname === '/' || pathname.endsWith('my-books.html')) {
        initIndexPage();

    } else if (pathname.endsWith('add.html')) {
        initAddPage();     // dodawanie książki i autora
    } else if (pathname.endsWith('edit.html')) {
        initEditPage();    // edycja książki
    }
});

/* ---------------- INDEX.HTML ---------------- */
function initIndexPage() {
    const tbody = document.querySelector('#booksTable tbody');
    const searchInput = document.getElementById('searchInput');
    const sortTitleBtn = document.getElementById('sortTitle');
    const sortAuthorBtn = document.getElementById('sortAuthor');

    let booksCache = [];

    function loadBooks() {
        fetch('/api/books')
            .then(res => res.json())
            .then(books => {
                booksCache = books;
                renderBooks(booksCache);
            });
    }

    function renderBooks(books) {
        tbody.innerHTML = '';
        books.forEach(book => {
            const tr = document.createElement('tr');

            tr.innerHTML = `
                <td>${book.title}</td>
                <td>${book.author}</td>
                <td id="actions-${book.id}">
                    <button class="read-btn">Przeczytano</button>
                    <button onclick="editBook(${book.id})">Edytuj</button>
                    <button onclick="deleteBook(${book.id})">Usuń</button>
                </td>
            `;

            tbody.appendChild(tr);

            const actionsCell = tr.querySelector(`#actions-${book.id}`);
            const readBtn = actionsCell.querySelector('.read-btn');
            const deleteBtn = actionsCell.querySelector('button[onclick^="deleteBook"]');

            // Sprawdź w localStorage czy książka została przeczytana
            const readStatus = localStorage.getItem(`read_${book.id}`);
            if (readStatus) {
                actionsCell.innerHTML = `${readStatus} <button onclick="deleteBook(${book.id})">Usuń</button>`;
            }

            // Obsługa kliknięcia "Przeczytano"
            readBtn.addEventListener('click', () => {
                const today = new Date();
                const formattedDate = today.toLocaleDateString('pl-PL');
                const text = `Przeczytano: ${formattedDate}`;

                actionsCell.innerHTML = `${text} <button onclick="deleteBook(${book.id})">Usuń</button>`;


                localStorage.setItem(`read_${book.id}`, text);
            });
        });
    }
    window.editBook = function (id) {
        window.location.href = `edit.html?id=${id}`;
    }

    window.deleteBook = function (id) {
        if (confirm('Na pewno chcesz usunąć książkę?')) {
            fetch(`/api/books/${id}`, { method: 'DELETE' })
                .then(() => loadBooks());
        }
    }

    searchInput.addEventListener('input', () => {
        const filter = searchInput.value.toLowerCase();
        document.querySelectorAll('#booksTable tbody tr').forEach(row => {
            const title = row.children[0].textContent.toLowerCase();
            const author = row.children[1].textContent.toLowerCase();
            row.style.display = (title.includes(filter) || author.includes(filter)) ? '' : 'none';
        });
    });

    // SORTOWANIE PO TYTULE
    sortTitleBtn.addEventListener('click', () => {
        const sorted = [...booksCache].sort((a, b) => a.title.localeCompare(b.title));
        renderBooks(sorted);
    });

    // SORTOWANIE PO AUTORZE
    sortAuthorBtn.addEventListener('click', () => {
        const sorted = [...booksCache].sort((a, b) => a.author.localeCompare(b.author));
        renderBooks(sorted);
    });

    loadBooks();
}

/* ---------------- ADD.HTML ---------------- */
function initAddPage() {
    const authorInput = document.getElementById('authorInput');
    const suggestions = document.getElementById('suggestions');
    const authorIdInput = document.getElementById('authorId');
    const authorList = document.getElementById('authorList');

    // AUTOCOMPLETE AUTORÓW
    authorInput.addEventListener('input', () => {
        const query = authorInput.value.trim();
        if (query.length < 1) {
            suggestions.innerHTML = '';
            suggestions.style.display = 'none';
            authorIdInput.value = '';
            return;
        }

        fetch('/api/authors')
            .then(res => res.json())
            .then(authors => {
                const filtered = authors.filter(a =>
                    a.name.toLowerCase().includes(query.toLowerCase())
                );

                suggestions.innerHTML = '';
                if (filtered.length === 0) {
                    suggestions.style.display = 'none';
                    return;
                }

                filtered.forEach(author => {
                    const div = document.createElement('div');
                    div.textContent = author.name;
                    div.classList.add('suggestion-item');


                    div.addEventListener('click', () => {
                        authorInput.value = author.name;
                        authorIdInput.value = author.id;
                        suggestions.innerHTML = '';
                        suggestions.style.display = 'none';
                    });

                    suggestions.appendChild(div);
                });

                suggestions.style.display = 'flex';
            });
    });

    // Ukryj podpowiedzi gdy klikniemy poza inputem
    document.addEventListener('click', (e) => {
        if (!authorInput.contains(e.target) && !suggestions.contains(e.target)) {
            suggestions.innerHTML = '';
            suggestions.style.display = 'none';
        }
    });

    document.getElementById('bookForm').addEventListener('submit', async e => {
        e.preventDefault();

        const title = document.getElementById('title').value.trim();
        const author_id = authorIdInput.value;


        if (title.length < 2) {
            return alert('Tytuł musi mieć minimum 2 znaki!');
        }

        if (!author_id) {
            return alert('Wybierz autora z listy podpowiedzi!');
        }

        try {
            const response = await fetch('/api/books', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, author_id })
            });

            const data = await response.json();

            if (!response.ok) {

                return alert(data.message || 'Błąd przy dodawaniu książki');
            }

            alert('Książka dodana!');
            window.location.href = 'my-books.html';
        } catch (err) {
            console.error(err);
            alert('Wystąpił błąd przy wysyłaniu danych');
        }
    });

    // DODAWANIE AUTORA
    document.getElementById('authorForm').addEventListener('submit', e => {
        e.preventDefault();
        fetch('/api/authors', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: document.getElementById('authorName').value })
        }).then(res => res.json())
            .then(() => {
                document.getElementById('authorName').value = '';
                loadAuthors();
            });
    });

    // ŁADOWANIE AUTORÓW
    function loadAuthors() {
        fetch('/api/authors')
            .then(res => res.json())
            .then(authors => {
                authorList.innerHTML = '';
                authors.forEach(author => {
                    const li = document.createElement('li');
                    li.textContent = author.name + ' ';

                    const deleteBtn = document.createElement('button');
                    deleteBtn.textContent = 'Usuń';
                    deleteBtn.classList.add('action-btn');
                    deleteBtn.addEventListener('click', () => deleteAuthor(author.id));

                    li.appendChild(deleteBtn);
                    authorList.appendChild(li);
                });
            });
    }

    function deleteAuthor(id) {
        if (!confirm('Na pewno chcesz usunąć autora?')) return;
        fetch(`/api/authors/${id}`, { method: 'DELETE' })
            .then(res => res.json())
            .then(data => {
                if (data.error) alert(data.error);
                else loadAuthors();
            });
    }

    loadAuthors();
}

/* ---------------- EDIT.HTML ---------------- */
function initEditPage() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    const authorSelect = document.getElementById('authorSelect');

    // Pobierz autorów
    fetch('/api/authors')
        .then(res => res.json())
        .then(authors => {
            authors.forEach(author => {
                const option = document.createElement('option');
                option.value = author.id;
                option.textContent = author.name;
                authorSelect.appendChild(option);
            });
        });

    // Pobierz książkę
    fetch('/api/books')
        .then(res => res.json())
        .then(books => {
            const book = books.find(b => b.id == id);
            if (book) document.getElementById('title').value = book.title;
        });

    // Zapisz zmiany
    document.getElementById('editForm').addEventListener('submit', e => {
        e.preventDefault();
        fetch(`/api/books/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                title: document.getElementById('title').value,
                author_id: authorSelect.value
            })
        }).then(() => window.location.href = 'my-books.html');
    });
}

