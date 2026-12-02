<?php declare(strict_types=1); ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Algo Quest - Belajar Percabangan &amp; Perulangan</title>
    <link rel="stylesheet" href="assets/style.css">
</head>
<body>
<main class="app">
    <header class="hud">
        <h1>Algo Quest</h1>
        <div class="hud-info">
            <span id="hudTopic" class="badge">-</span>
            <span id="hudNumber">Soal 0/0</span>
            <span id="hudLives" class="lives" aria-label="Nyawa"></span>
            <span id="hudScore">Skor 0</span>
        </div>
    </header>

    <section class="question-panel">
        <p id="qTitle" class="q-title"></p>
        <p id="qText" class="q-text">Tekan Mulai untuk bermain.</p>
        <pre id="qCode" class="q-code" hidden></pre>
    </section>

    <div class="stage">
        <canvas id="game" width="960" height="420"></canvas>

        <div id="overlayStart" class="overlay">
            <div class="card">
                <h2>Algo Quest</h2>
                <p>Telusuri kode, lalu <strong>sundul balok</strong> yang berisi jawaban yang benar!</p>
                <ul class="howto">
                    <li><kbd>&larr;</kbd> <kbd>&rarr;</kbd> atau <kbd>A</kbd> <kbd>D</kbd> : berjalan</li>
                    <li><kbd>Spasi</kbd> / <kbd>&uarr;</kbd> / <kbd>W</kbd> : lompat (sundul balok dari bawah)</li>
                </ul>
                <div class="modes">
                    <button class="btn" data-mode="semua">Semua Materi</button>
                    <button class="btn alt" data-mode="percabangan">Percabangan</button>
                    <button class="btn alt" data-mode="perulangan">Perulangan</button>
                </div>
            </div>
        </div>

        <div id="overlayFeedback" class="overlay" hidden>
            <div class="card">
                <h2 id="fbTitle"></h2>
                <p id="fbText"></p>
                <button id="fbNext" class="btn">Lanjut (Enter)</button>
            </div>
        </div>

        <div id="overlayEnd" class="overlay" hidden>
            <div class="card">
                <h2 id="endTitle"></h2>
                <p id="endText"></p>
                <button id="endRestart" class="btn">Main Lagi</button>
            </div>
        </div>
    </div>

    <div class="touch" aria-hidden="true">
        <button data-key="left">&larr;</button>
        <button data-key="right">&rarr;</button>
        <button data-key="jump" class="jump">Lompat</button>
    </div>
</main>
<script src="assets/game.js"></script>
</body>
</html>
