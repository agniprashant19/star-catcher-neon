<?php
declare(strict_types=1);
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Star Catcher – Neon Arcade</title>
    <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%23090d24'/%3E%3Cpolygon points='32,8 39,24 56,26 43,38 47,55 32,46 17,55 21,38 8,26 25,24' fill='%23fbbf24' stroke='%23a855f7' stroke-width='3'/%3E%3C/svg%3E">
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <div class="bg-stars" aria-hidden="true"></div>

    <main class="app-shell">
        <header class="app-header">
            <div class="brand">
                <svg class="brand-icon" viewBox="0 0 48 48" aria-hidden="true">
                    <polygon points="24,4 29.8,16.6 43.6,18.4 33.4,28 36,41.6 24,34.8 12,41.6 14.6,28 4.4,18.4 18.2,16.6" fill="#fbbf24" stroke="#c084fc" stroke-width="2.5"/>
                </svg>
                <div>
                    <p class="brand-tag">NEON ARCADE</p>
                    <h1 class="brand-title">Star Catcher</h1>
                </div>
            </div>
            <div class="header-badge">60s Survival Challenge</div>
        </header>

        <!-- 1. WELCOME SCREEN -->
        <section id="welcome-screen" class="screen active" aria-labelledby="welcome-heading">
            <div class="card hero-card">
                <div class="hero-copy">
                    <span class="pill">IWT Assignment 2</span>
                    <h2 id="welcome-heading">Catch the Falling Stars. Dodge the Red Mines.</h2>
                    <p class="subtitle">
                        Slide your neon energy basket across the cosmos. Collect glowing stars for points before the 60-second timer runs out!
                    </p>
                </div>

                <div class="legend-grid" aria-label="Game items and scoring">
                    <div class="legend-item legend-star">
                        <svg viewBox="0 0 40 40" class="legend-icon" aria-hidden="true">
                            <polygon points="20,4 24.5,14 35.5,15.4 27.4,23 29.5,34 20,28.5 10.5,34 12.6,23 4.5,15.4 15.5,14" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.8"/>
                        </svg>
                        <div>
                            <strong>Normal Star</strong>
                            <span>+10 pts</span>
                        </div>
                    </div>

                    <div class="legend-item legend-gold">
                        <svg viewBox="0 0 40 40" class="legend-icon" aria-hidden="true">
                            <polygon points="20,3 25,13.5 36.5,15 28,23 30.2,34.5 20,29 9.8,34.5 12,23 3.5,15 15,13.5" fill="#fbbf24" stroke="#fef3c7" stroke-width="1.8"/>
                        </svg>
                        <div>
                            <strong>Golden Star</strong>
                            <span>+25 pts</span>
                        </div>
                    </div>

                    <div class="legend-item legend-hazard">
                        <svg viewBox="0 0 40 40" class="legend-icon" aria-hidden="true">
                            <polygon points="20,4 25,12 34,10 30,19 37,25 28,28 29,37 20,32 11,37 12,28 3,25 10,19 6,10 15,12" fill="#f43f5e" stroke="#fecdd3" stroke-width="1.5"/>
                        </svg>
                        <div>
                            <strong>Red Obstacle</strong>
                            <span>-15 pts &amp; -1 Life</span>
                        </div>
                    </div>
                </div>

                <form id="start-form" class="player-form" novalidate>
                    <label for="player-name" class="input-label">Enter Player Name</label>
                    <div class="input-row">
                        <input
                            type="text"
                            id="player-name"
                            name="player_name"
                            maxlength="30"
                            placeholder="e.g. Aarav"
                            autocomplete="nickname"
                            required
                        >
                    </div>
                    <p id="name-error" class="form-error" role="alert" hidden></p>

                    <div class="action-row">
                        <button type="submit" id="start-btn" class="btn btn-primary">
                            Start Game
                        </button>
                        <button type="button" id="welcome-leaderboard-btn" class="btn btn-secondary">
                            Leaderboard
                        </button>
                    </div>
                </form>

                <p class="controls-hint">
                    Controls: <strong>Left / Right Arrows</strong> or <strong>A / D</strong> on keyboard, <strong>Space / P</strong> to pause, or use touch buttons on mobile.
                </p>
            </div>
        </section>

        <!-- 2. GAMEPLAY SCREEN -->
        <section id="game-screen" class="screen" aria-label="Gameplay Area">
            <div class="hud-bar">
                <div class="hud-stat">
                    <span class="hud-label">Player</span>
                    <span id="hud-player" class="hud-value hud-player-name">Player</span>
                </div>
                <div class="hud-stat">
                    <span class="hud-label">Score</span>
                    <span id="hud-score" class="hud-value">0</span>
                </div>
                <div class="hud-stat">
                    <span class="hud-label">Time</span>
                    <span id="hud-timer" class="hud-value">60s</span>
                </div>
                <div class="hud-stat">
                    <span class="hud-label">Lives</span>
                    <span id="hud-lives" class="hud-value hud-lives" aria-label="3 lives remaining"></span>
                </div>
                <div class="hud-actions">
                    <button type="button" id="pause-btn" class="btn btn-small btn-secondary">Pause</button>
                    <button type="button" id="restart-btn" class="btn btn-small btn-outline">Restart</button>
                </div>
            </div>

            <div class="canvas-wrap">
                <canvas id="game-canvas" width="760" height="480" aria-label="Star Catcher game canvas"></canvas>

                <div id="pause-overlay" class="pause-overlay" hidden>
                    <div class="pause-box">
                        <h3>Game Paused</h3>
                        <p id="pause-reason">Take a breather. Timer and stars are frozen.</p>
                        <div class="action-row">
                            <button type="button" id="resume-btn" class="btn btn-primary">Resume</button>
                            <button type="button" id="overlay-restart-btn" class="btn btn-secondary">Restart</button>
                        </div>
                    </div>
                </div>
            </div>

            <div id="touch-controls" class="touch-controls" aria-label="Touch movement controls">
                <button type="button" id="touch-left-btn" class="touch-btn" aria-label="Move Left">
                    &#9664; Left
                </button>
                <button type="button" id="touch-right-btn" class="touch-btn" aria-label="Move Right">
                    Right &#9654;
                </button>
            </div>
        </section>

        <!-- 3. GAME OVER SCREEN -->
        <section id="gameover-screen" class="screen" aria-labelledby="gameover-heading">
            <div class="card result-card">
                <span id="gameover-reason" class="pill pill-accent">Time's Up!</span>
                <h2 id="gameover-heading">Game Over</h2>

                <div class="result-summary">
                    <div class="result-box">
                        <span class="hud-label">Player</span>
                        <strong id="go-player-name">-</strong>
                    </div>
                    <div class="result-box">
                        <span class="hud-label">Final Score</span>
                        <strong id="go-final-score" class="score-highlight">0</strong>
                    </div>
                </div>

                <div id="save-status" class="save-status" role="status" aria-live="polite">
                    Saving score...
                </div>

                <div class="action-row">
                    <button type="button" id="play-again-btn" class="btn btn-primary">Play Again</button>
                    <button type="button" id="go-leaderboard-btn" class="btn btn-secondary">Leaderboard</button>
                    <button type="button" id="go-home-btn" class="btn btn-outline">Change Player</button>
                </div>
            </div>
        </section>

        <!-- 4. LEADERBOARD SCREEN -->
        <section id="leaderboard-screen" class="screen" aria-labelledby="leaderboard-heading">
            <div class="card leaderboard-card">
                <div class="lb-header">
                    <div>
                        <p class="brand-tag">HALL OF FAME</p>
                        <h2 id="leaderboard-heading">Top 10 Scores</h2>
                    </div>
                    <div class="lb-actions">
                        <button type="button" id="lb-refresh-btn" class="btn btn-small btn-secondary">Refresh</button>
                        <button type="button" id="lb-back-btn" class="btn btn-small btn-outline">Back</button>
                    </div>
                </div>

                <div id="lb-loading" class="lb-state" hidden>Loading scores...</div>
                <div id="lb-error" class="lb-state lb-error" hidden></div>
                <div id="lb-empty" class="lb-state lb-empty" hidden>
                    No scores saved yet. Play a round to claim Rank #1!
                </div>

                <div id="lb-table-wrap" class="table-wrap" hidden>
                    <table class="lb-table">
                        <thead>
                            <tr>
                                <th>Rank</th>
                                <th>Player Name</th>
                                <th>Score</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody id="lb-tbody"></tbody>
                    </table>
                </div>
            </div>
        </section>
    </main>

    <script src="script.js"></script>
</body>
</html>
