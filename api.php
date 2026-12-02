<?php
declare(strict_types=1);

/**
 * API game. Semua kunci jawaban hanya ada di server (sesi PHP),
 * browser hanya menerima soal dan hasil pengecekan.
 *
 * POST action=start    [mode=semua|percabangan|perulangan]
 * POST action=question
 * POST action=answer   choice=<indeks balok yang disundul>
 */

session_start();
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

const MAX_LIVES = 3;
const POINTS_PER_CORRECT = 100;

function respond(array $data, int $status = 200): void
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function summary(array $g): array
{
    return [
        'score' => $g['score'],
        'lives' => $g['lives'],
        'total' => count($g['ids']),
        'number' => min($g['i'] + 1, count($g['ids'])),
    ];
}

$bank = require __DIR__ . '/data/questions.php';
$action = $_POST['action'] ?? '';

if ($action === 'start') {
    $mode = $_POST['mode'] ?? 'semua';
    $ids = [];
    foreach ($bank as $id => $q) {
        if ($mode === 'semua' || $q['topic'] === $mode) {
            $ids[] = $id;
        }
    }
    if (!$ids) {
        respond(['error' => 'Mode tidak dikenal.'], 400);
    }
    $_SESSION['game'] = [
        'ids' => $ids,
        'i' => 0,
        'score' => 0,
        'lives' => MAX_LIVES,
        'current' => null,
    ];
    respond(['ok' => true] + summary($_SESSION['game']));
}

if (!isset($_SESSION['game'])) {
    respond(['error' => 'Game belum dimulai.'], 409);
}
$g = &$_SESSION['game'];

if ($action === 'question') {
    if ($g['lives'] <= 0 || $g['i'] >= count($g['ids'])) {
        respond(['finished' => true, 'won' => $g['lives'] > 0] + summary($g));
    }

    if ($g['current'] === null) {
        $q = $bank[$g['ids'][$g['i']]];
        // Acak posisi balok supaya jawaban benar tidak selalu di tempat yang sama.
        $order = range(0, count($q['options']) - 1);
        shuffle($order);
        $g['current'] = [
            'order' => $order,
            'correct' => array_search($q['answer'], $order, true),
            'answered' => false,
        ];
    }

    $q = $bank[$g['ids'][$g['i']]];
    $options = array_map(fn ($k) => $q['options'][$k], $g['current']['order']);

    respond([
        'finished' => false,
        'topic' => $q['topic'],
        'title' => $q['title'],
        'question' => $q['question'],
        'code' => $q['code'],
        'options' => $options,
    ] + summary($g));
}

if ($action === 'answer') {
    $cur = $g['current'];
    if ($cur === null || $cur['answered']) {
        respond(['error' => 'Tidak ada soal aktif.'], 409);
    }
    $choice = filter_var($_POST['choice'] ?? null, FILTER_VALIDATE_INT);
    if ($choice === false || $choice < 0 || $choice >= count($cur['order'])) {
        respond(['error' => 'Pilihan tidak valid.'], 400);
    }

    $q = $bank[$g['ids'][$g['i']]];
    $correct = $choice === $cur['correct'];
    if ($correct) {
        $g['score'] += POINTS_PER_CORRECT;
    } else {
        $g['lives']--;
    }

    $g['i']++;
    $g['current'] = null;
    $finished = $g['lives'] <= 0 || $g['i'] >= count($g['ids']);

    respond([
        'correct' => $correct,
        'correctIndex' => $cur['correct'],
        'explanation' => $q['explanation'],
        'finished' => $finished,
        'won' => $g['lives'] > 0,
        'score' => $g['score'],
        'lives' => $g['lives'],
        'total' => count($g['ids']),
    ]);
}

respond(['error' => 'Aksi tidak dikenal.'], 400);
