# Moja Biblioteka

Aplikacja webowa dla miłośników literatury, w której mozna śledzić biezące trendy, wykonywać zadania oraz tworzyć swoją własną listę ksiązek - Do przeczytania.
Zbudowana w technologii Node.js + Express + SQLite + HTML/CSS/JS.

---

## Jak uruchomić projekt

1. Zainstaluj Node.js (wersja LTS).

Sprawdź:
node -v
npm -v

2. Wejdź do folderu backend:

cd backend

3. Zainstaluj zależności:

npm install


4. Uruchom serwer:

npm start

lub

node server.js

5. Otwórz w przeglądarce:

http://localhost:3000

---

## Baza danych

SQLite (library.db)

Tabele:
- authors
- books

Relacja:
books.author_id → authors.id


Projekt zawiera walidację danych, obsługę błędów oraz strukturę MVC (routes, models).

Autor:
Maria Wolańska
