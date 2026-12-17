-- Star Catcher - Neon Arcade Database Schema
-- Import this file in phpMyAdmin or MySQL CLI before running the game.

CREATE DATABASE IF NOT EXISTS star_catcher_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE star_catcher_db;

CREATE TABLE IF NOT EXISTS scores (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    player_name VARCHAR(30) NOT NULL,
    score INT UNSIGNED NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_scores_rank (score DESC, created_at ASC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
