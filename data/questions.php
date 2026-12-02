<?php
/**
 * Bank soal. Tambahkan soal baru dengan menyalin salah satu blok di bawah.
 *
 * topic       : 'percabangan' | 'perulangan'
 * title       : judul pendek soal
 * question    : kalimat pertanyaan
 * code        : potongan kode yang harus ditelusuri (boleh kosong)
 * options     : daftar pilihan jawaban (2-4 pilihan, tampil sebagai balok)
 * answer      : indeks jawaban benar pada 'options' (dimulai dari 0)
 * explanation : penjelasan langkah demi langkah yang tampil setelah menjawab
 */
return [
    // ================= PERCABANGAN =================
    [
        'topic' => 'percabangan',
        'title' => 'if - else if - else',
        'question' => 'Apa yang dicetak oleh program ini?',
        'code' => <<<'CODE'
        
Apa nama lain dari Riyadi?;

CODE,
        'options' => ['Adit', 'Bayu', 'Cindi', 'Bagas'],
        'answer' =>0,
        'explanation' => '75 >= 80 salah, jadi lanjut ke kondisi berikutnya. 75 >= 70 benar, maka echo "B" dijalankan dan sisa cabang (else) dilewati.',
    ],
    [
        'topic' => 'percabangan',
        'title' => 'Operator logika AND',
        'question' => 'Apa yang dicetak oleh program ini?',
        'code' => <<<'CODE'
$umur = 17;

if ($umur >= 17 && $umur <= 60) {
    echo "Boleh";
} else {
    echo "Tidak";
}
CODE,
        'options' => ['Boleh', 'Tidak', 'Error', 'Tidak ada output'],
        'answer' => 0,
        'explanation' => 'Operator && menuntut KEDUA kondisi benar. 17 >= 17 benar dan 17 <= 60 benar, jadi hasilnya benar dan "Boleh" tercetak.',
    ],
    [
        'topic' => 'percabangan',
        'title' => 'Melacak nilai variabel',
        'question' => 'Berapa nilai $x yang dicetak?',
        'code' => <<<'CODE'
$x = 7;
$y = 3;

if ($x > $y) {
    $x = $x - $y;
} else {
    $x = $x + $y;
}

echo $x;
CODE,
        'options' => ['10', '4', '7', '3'],
        'answer' => 1,
        'explanation' => '7 > 3 benar, jadi blok if dijalankan: $x = 7 - 3 = 4. Blok else tidak disentuh sama sekali.',
    ],
    [
        'topic' => 'percabangan',
        'title' => 'switch tanpa break',
        'question' => 'Apa yang dicetak jika $n = 2?',
        'code' => <<<'CODE'
$n = 2;

switch ($n) {
    case 1:
        echo "A";
        break;
    case 2:
        echo "B";
    case 3:
        echo "C";
        break;
    case 4:
        echo "D";
}
CODE,
        'options' => ['B', 'BC', 'BCD', 'C'],
        'answer' => 1,
        'explanation' => 'switch masuk ke case 2 dan mencetak "B". Karena tidak ada break, eksekusi "jatuh" ke case 3 dan mencetak "C", lalu break menghentikannya.',
    ],

    // ================= PERULANGAN =================
    [
        'topic' => 'perulangan',
        'title' => 'for dasar',
        'question' => 'Apa yang dicetak oleh program ini?',
        'code' => <<<'CODE'
for ($i = 1; $i <= 5; $i++) {
    echo $i . " ";
}
CODE,
        'options' => ['1 2 3 4', '1 2 3 4 5', '0 1 2 3 4', '1 2 3 4 5 6'],
        'answer' => 1,
        'explanation' => '$i mulai dari 1 dan terus naik 1 selama $i <= 5. Saat $i menjadi 6 kondisi salah dan perulangan berhenti, jadi tercetak 1 sampai 5.',
    ],
    [
        'topic' => 'perulangan',
        'title' => 'for dengan langkah 3',
        'question' => 'Apa yang dicetak oleh program ini?',
        'code' => <<<'CODE'
for ($i = 0; $i < 10; $i += 3) {
    echo $i . " ";
}
CODE,
        'options' => ['0 3 6 9', '3 6 9', '0 3 6 9 12', '0 1 2 3'],
        'answer' => 0,
        'explanation' => '$i: 0, 3, 6, 9 (semuanya < 10). Berikutnya $i = 12, kondisi 12 < 10 salah, perulangan berhenti.',
    ],
    [
        'topic' => 'perulangan',
        'title' => 'Akumulator',
        'question' => 'Berapa nilai $total yang dicetak?',
        'code' => <<<'CODE'
$total = 0;

for ($i = 1; $i <= 4; $i++) {
    $total += $i;
}

echo $total;
CODE,
        'options' => ['4', '6', '10', '24'],
        'answer' => 2,
        'explanation' => 'Putaran 1: 0+1=1. Putaran 2: 1+2=3. Putaran 3: 3+3=6. Putaran 4: 6+4=10.',
    ],
    [
        'topic' => 'perulangan',
        'title' => 'while',
        'question' => 'Apa yang dicetak oleh program ini?',
        'code' => <<<'CODE'
$i = 5;

while ($i > 0) {
    echo $i;
    $i -= 2;
}
CODE,
        'options' => ['531', '5321', '53', '54321'],
        'answer' => 0,
        'explanation' => '$i = 5 (cetak 5), lalu 3 (cetak 3), lalu 1 (cetak 1), lalu -1. Kondisi -1 > 0 salah, berhenti. Hasil: 531.',
    ],
    [
        'topic' => 'perulangan',
        'title' => 'do-while',
        'question' => 'Berapa kali huruf X dicetak?',
        'code' => <<<'CODE'
$i = 10;

do {
    echo "X";
    $i++;
} while ($i < 10);
CODE,
        'options' => ['0 kali', '1 kali', '10 kali', 'Tak terhingga'],
        'answer' => 1,
        'explanation' => 'do-while mengecek kondisi SETELAH badan perulangan dijalankan. Jadi "X" tercetak sekali dulu, baru 11 < 10 dicek dan ternyata salah.',
    ],
    [
        'topic' => 'perulangan',
        'title' => 'Perulangan + percabangan (continue)',
        'question' => 'Apa yang dicetak oleh program ini?',
        'code' => <<<'CODE'
for ($i = 1; $i <= 5; $i++) {
    if ($i % 2 == 0) {
        continue;
    }
    echo $i;
}
CODE,
        'options' => ['12345', '24', '135', '15'],
        'answer' => 2,
        'explanation' => 'Jika $i genap, continue melompati echo dan lanjut ke putaran berikutnya. Hanya bilangan ganjil yang tercetak: 1, 3, 5.',
    ],
    [
        'topic' => 'perulangan',
        'title' => 'Menghitung jumlah putaran',
        'question' => 'Berapa kali badan perulangan dijalankan?',
        'code' => <<<'CODE'
for ($i = 2; $i <= 20; $i += 4) {
    // badan perulangan
}
CODE,
        'options' => ['4 kali', '5 kali', '9 kali', '10 kali'],
        'answer' => 1,
        'explanation' => 'Nilai $i: 2, 6, 10, 14, 18 (masih <= 20). Berikutnya 22 sudah melebihi 20. Total 5 putaran.',
    ],
];
