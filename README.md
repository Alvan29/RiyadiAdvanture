# Algo Quest - Game Belajar Percabangan & Perulangan

Game platformer 2D: telusuri kode, lalu **sundul balok** yang berisi jawaban yang benar.

## Cara menjalankan
Butuh PHP 8.0+ (tanpa database, tanpa composer).

    cd game-algoritma
    php -S localhost:8000

Buka http://localhost:8000. Alternatif: salin folder ini ke `htdocs` (XAMPP) atau `www` (Laragon).

## Kontrol
- Jalan: panah kiri/kanan atau A/D
- Lompat: Spasi, panah atas, atau W (tombol layar sentuh tersedia di HP)

## Struktur
- `index.php`        halaman game
- `api.php`          API (sesi PHP: skor, nyawa, acak posisi jawaban, cek jawaban)
- `data/questions.php` bank soal (tambah soal di sini)
- `assets/game.js`   mesin game (fisika, render canvas)
- `assets/style.css` tampilan

## Menambah soal
Salin satu blok di `data/questions.php`, ubah `topic`, `code`, `options`, `answer`
(indeks jawaban benar, mulai dari 0), dan `explanation`. Jumlah pilihan 2-4.
Kunci jawaban hanya ada di server, tidak dikirim ke browser.
