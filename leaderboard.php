<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    send_json([
        'success' => false,
        'message' => 'Method not allowed. Use GET.',
    ], 405);
}

try {
    $pdo = get_db_connection();
    $stmt = $pdo->prepare(
        'SELECT id, player_name, score, created_at
         FROM scores
         ORDER BY score DESC, created_at ASC
         LIMIT 10'
    );
    $stmt->execute();
    $rows = $stmt->fetchAll();

    $scores = array_map(static function (array $row): array {
        $timestamp = strtotime((string) $row['created_at']);
        return [
            'id' => (int) $row['id'],
            'player_name' => (string) $row['player_name'],
            'score' => (int) $row['score'],
            'created_at' => (string) $row['created_at'],
            'created_at_formatted' => $timestamp ? date('d M Y, h:i A', $timestamp) : (string) $row['created_at'],
        ];
    }, $rows);

    send_json([
        'success' => true,
        'scores' => $scores,
    ], 200);
} catch (Throwable $e) {
    error_log('[StarCatcher][leaderboard] ' . $e->getMessage());
    send_json([
        'success' => false,
        'message' => 'Could not load leaderboard due to a database error.',
    ], 500);
}
