<?php
declare(strict_types=1);

/**
 * Database and application configuration for Star Catcher – Neon Arcade.
 * Credentials can be overridden via environment variables for hosting/production.
 */

define('DB_HOST', getenv('STAR_CATCHER_DB_HOST') ?: '127.0.0.1');
define('DB_PORT', getenv('STAR_CATCHER_DB_PORT') ?: '3306');
define('DB_NAME', getenv('STAR_CATCHER_DB_NAME') ?: 'star_catcher_db');
define('DB_USER', getenv('STAR_CATCHER_DB_USER') ?: 'root');
define('DB_PASS', getenv('STAR_CATCHER_DB_PASS') !== false ? getenv('STAR_CATCHER_DB_PASS') : '');

define('MAX_PLAYER_NAME_LENGTH', 30);
define('MIN_SCORE', 0);
define('MAX_SCORE', 10000);

/**
 * Send a clean JSON response and terminate execution.
 */
function send_json(array $payload, int $statusCode = 200): void
{
    http_response_code($statusCode);
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

/**
 * Create a PDO connection using UTF-8 and strict prepared statements.
 *
 * @throws PDOException When the database connection fails.
 */
function get_db_connection(): PDO
{
    $dsn = sprintf(
        'mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4',
        DB_HOST,
        DB_PORT,
        DB_NAME
    );

    return new PDO($dsn, DB_USER, DB_PASS, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
}
