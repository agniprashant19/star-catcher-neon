<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    send_json([
        'success' => false,
        'message' => 'Method not allowed. Use POST.',
    ], 405);
}

$rawBody = file_get_contents('php://input');
$data = json_decode($rawBody ?: '', true);

if (!is_array($data)) {
    send_json([
        'success' => false,
        'message' => 'Invalid JSON request body.',
    ], 400);
}

// Validate player name
$rawName = $data['player_name'] ?? null;
if (!is_string($rawName)) {
    send_json([
        'success' => false,
        'message' => 'Player name must be a valid string.',
    ], 400);
}

$playerName = trim(preg_replace('/\s+/', ' ', $rawName) ?? '');
$nameLength = function_exists('mb_strlen') ? mb_strlen($playerName, 'UTF-8') : strlen($playerName);

if ($playerName === '' || $nameLength > MAX_PLAYER_NAME_LENGTH) {
    send_json([
        'success' => false,
        'message' => 'Player name must be between 1 and 30 characters.',
    ], 400);
}

if (!preg_match('/^[a-zA-Z0-9 _.-]+$/', $playerName)) {
    send_json([
        'success' => false,
        'message' => 'Player name contains unsupported characters.',
    ], 400);
}

// Validate score strictly as an integer within reasonable arcade bounds
$rawScore = $data['score'] ?? null;
if (is_bool($rawScore) || is_float($rawScore) || is_array($rawScore) || $rawScore === null) {
    send_json([
        'success' => false,
        'message' => 'Score must be an integer.',
    ], 400);
}

if (is_string($rawScore)) {
    if (!preg_match('/^\d+$/', $rawScore)) {
        send_json([
            'success' => false,
            'message' => 'Score must be a non-negative integer.',
        ], 400);
    }
    $score = (int) $rawScore;
} elseif (is_int($rawScore)) {
    $score = $rawScore;
} else {
    send_json([
        'success' => false,
        'message' => 'Invalid score value.',
    ], 400);
}

if ($score < MIN_SCORE || $score > MAX_SCORE) {
    send_json([
        'success' => false,
        'message' => sprintf('Score must be between %d and %d.', MIN_SCORE, MAX_SCORE),
    ], 400);
}

try {
    $pdo = get_db_connection();
    $stmt = $pdo->prepare('INSERT INTO scores (player_name, score) VALUES (:player_name, :score)');
    $stmt->execute([
        ':player_name' => $playerName,
        ':score' => $score,
    ]);

    send_json([
        'success' => true,
        'message' => 'Score saved to leaderboard!',
        'data' => [
            'id' => (int) $pdo->lastInsertId(),
            'player_name' => $playerName,
            'score' => $score,
        ],
    ], 201);
} catch (Throwable $e) {
    error_log('[StarCatcher][save_score] ' . $e->getMessage());
    send_json([
        'success' => false,
        'message' => 'Could not save score due to a database error.',
    ], 500);
}
