(() => {
    "use strict";

    // Game configuration constants
    const GAME_DURATION = 60;
    const STARTING_LIVES = 3;
    const CANVAS_WIDTH = 760;
    const CANVAS_HEIGHT = 480;
    const BASKET_WIDTH = 108;
    const BASKET_HEIGHT = 22;
    const BASKET_SPEED = 460;
    const SPAWN_INTERVAL_MIN = 0.42;
    const SPAWN_INTERVAL_MAX = 0.82;

    // Screen elements
    const screens = {
        welcome: document.getElementById("welcome-screen"),
        game: document.getElementById("game-screen"),
        gameover: document.getElementById("gameover-screen"),
        leaderboard: document.getElementById("leaderboard-screen"),
    };

    // Welcome form & buttons
    const startForm = document.getElementById("start-form");
    const playerNameInput = document.getElementById("player-name");
    const nameError = document.getElementById("name-error");
    const welcomeLeaderboardBtn = document.getElementById("welcome-leaderboard-btn");

    // HUD & gameplay controls
    const hudPlayer = document.getElementById("hud-player");
    const hudScore = document.getElementById("hud-score");
    const hudTimer = document.getElementById("hud-timer");
    const hudLives = document.getElementById("hud-lives");
    const pauseBtn = document.getElementById("pause-btn");
    const restartBtn = document.getElementById("restart-btn");
    const pauseOverlay = document.getElementById("pause-overlay");
    const pauseReason = document.getElementById("pause-reason");
    const resumeBtn = document.getElementById("resume-btn");
    const overlayRestartBtn = document.getElementById("overlay-restart-btn");
    const touchLeftBtn = document.getElementById("touch-left-btn");
    const touchRightBtn = document.getElementById("touch-right-btn");

    // Game Over elements
    const gameoverReason = document.getElementById("gameover-reason");
    const goPlayerName = document.getElementById("go-player-name");
    const goFinalScore = document.getElementById("go-final-score");
    const saveStatus = document.getElementById("save-status");
    const playAgainBtn = document.getElementById("play-again-btn");
    const goLeaderboardBtn = document.getElementById("go-leaderboard-btn");
    const goHomeBtn = document.getElementById("go-home-btn");

    // Leaderboard elements
    const lbRefreshBtn = document.getElementById("lb-refresh-btn");
    const lbBackBtn = document.getElementById("lb-back-btn");
    const lbLoading = document.getElementById("lb-loading");
    const lbError = document.getElementById("lb-error");
    const lbEmpty = document.getElementById("lb-empty");
    const lbTableWrap = document.getElementById("lb-table-wrap");
    const lbTbody = document.getElementById("lb-tbody");

    // Canvas setup
    const canvas = document.getElementById("game-canvas");
    const ctx = canvas.getContext("2d");

    // Decorative background stars inside the canvas
    const bgStars = Array.from({ length: 55 }, () => ({
        x: Math.random() * CANVAS_WIDTH,
        y: Math.random() * CANVAS_HEIGHT,
        r: 0.7 + Math.random() * 1.6,
        alpha: 0.25 + Math.random() * 0.6,
    }));

    // Central game state
    const state = {
        activeScreen: "welcome",
        previousScreen: "welcome",
        playerName: "",
        score: 0,
        lives: STARTING_LIVES,
        timeLeft: GAME_DURATION,
        isRunning: false,
        isPaused: false,
        isGameOver: false,
        scoreSubmitted: false,
        isSubmittingScore: false,
        animationFrameId: null,
        lastTimestamp: 0,
        spawnTimer: 0,
        nextSpawnDelay: 0.6,
        items: [],
        popups: [],
        keys: {
            left: false,
            right: false,
        },
        basket: {
            x: (CANVAS_WIDTH - BASKET_WIDTH) / 2,
            y: CANVAS_HEIGHT - 44,
            width: BASKET_WIDTH,
            height: BASKET_HEIGHT,
        },
    };

    function showScreen(name) {
        if (state.activeScreen !== "leaderboard" && name === "leaderboard") {
            state.previousScreen = state.activeScreen;
        }
        state.activeScreen = name;

        Object.entries(screens).forEach(([key, el]) => {
            el.classList.toggle("active", key === name);
        });
    }

    function stopAnimationLoop() {
        if (state.animationFrameId !== null) {
            cancelAnimationFrame(state.animationFrameId);
            state.animationFrameId = null;
        }
    }

    function validatePlayerName(rawName) {
        const cleaned = rawName.trim().replace(/\s+/g, " ");
        if (!cleaned) {
            return { valid: false, message: "Please enter your name before starting." };
        }
        if (cleaned.length > 30) {
            return { valid: false, message: "Name must be 30 characters or fewer." };
        }
        if (!/^[a-zA-Z0-9 _.-]+$/.test(cleaned)) {
            return {
                valid: false,
                message: "Use only letters, numbers, spaces, dots, hyphens, or underscores.",
            };
        }
        return { valid: true, value: cleaned };
    }

    function updateHud() {
        hudPlayer.textContent = state.playerName;
        hudScore.textContent = String(state.score);
        hudTimer.textContent = `${Math.ceil(state.timeLeft)}s`;

        const hearts = "\u2665".repeat(Math.max(0, state.lives)) +
            "\u2661".repeat(Math.max(0, STARTING_LIVES - state.lives));
        hudLives.textContent = hearts;
        hudLives.setAttribute("aria-label", `${state.lives} lives remaining`);

        pauseBtn.textContent = state.isPaused ? "Resume" : "Pause";
    }

    function resetGameState() {
        stopAnimationLoop();
        state.score = 0;
        state.lives = STARTING_LIVES;
        state.timeLeft = GAME_DURATION;
        state.isRunning = true;
        state.isPaused = false;
        state.isGameOver = false;
        state.scoreSubmitted = false;
        state.isSubmittingScore = false;
        state.items = [];
        state.popups = [];
        state.spawnTimer = 0;
        state.nextSpawnDelay = 0.45;
        state.lastTimestamp = 0;
        state.keys.left = false;
        state.keys.right = false;
        state.basket.x = (CANVAS_WIDTH - BASKET_WIDTH) / 2;
        pauseOverlay.hidden = true;
        updateHud();
    }

    function startGame() {
        resetGameState();
        showScreen("game");
        state.animationFrameId = requestAnimationFrame(gameLoop);
    }

    function pauseGame(reasonText = "Take a breather. Timer and stars are frozen.") {
        if (!state.isRunning || state.isGameOver || state.isPaused) {
            return;
        }
        state.isPaused = true;
        state.keys.left = false;
        state.keys.right = false;
        stopAnimationLoop();
        pauseReason.textContent = reasonText;
        pauseOverlay.hidden = false;
        updateHud();
        renderCanvas();
    }

    function resumeGame() {
        if (!state.isRunning || state.isGameOver || !state.isPaused) {
            return;
        }
        state.isPaused = false;
        state.lastTimestamp = 0;
        pauseOverlay.hidden = true;
        updateHud();
        stopAnimationLoop();
        state.animationFrameId = requestAnimationFrame(gameLoop);
    }

    function togglePause() {
        if (state.activeScreen !== "game" || !state.isRunning || state.isGameOver) {
            return;
        }
        if (state.isPaused) {
            resumeGame();
        } else {
            pauseGame();
        }
    }

    function spawnItem() {
        const roll = Math.random();
        let type = "star";
        let radius = 15;
        let speed = 175 + Math.random() * 110;

        if (roll < 0.17) {
            type = "gold";
            radius = 16;
            speed = 215 + Math.random() * 115;
        } else if (roll < 0.43) {
            type = "hazard";
            radius = 17;
            speed = 195 + Math.random() * 125;
        }

        // Slightly increase speed as time progresses
        const elapsedRatio = (GAME_DURATION - state.timeLeft) / GAME_DURATION;
        speed += elapsedRatio * 85;

        const padding = radius + 12;
        const x = padding + Math.random() * (CANVAS_WIDTH - padding * 2);

        state.items.push({
            type,
            x,
            y: -radius - 6,
            radius,
            speed,
            rotation: Math.random() * Math.PI * 2,
            spin: (Math.random() - 0.5) * 3.2,
        });
    }

    function addPopup(x, y, text, color) {
        state.popups.push({
            x,
            y,
            text,
            color,
            life: 0.75,
            maxLife: 0.75,
        });
    }

    function handleCollision(item) {
        if (item.type === "star") {
            state.score += 10;
            addPopup(item.x, item.y, "+10", "#38bdf8");
        } else if (item.type === "gold") {
            state.score += 25;
            addPopup(item.x, item.y, "+25", "#fbbf24");
        } else if (item.type === "hazard") {
            state.score = Math.max(0, state.score - 15);
            state.lives = Math.max(0, state.lives - 1);
            addPopup(item.x, item.y, "-15 | -1 Life", "#f43f5e");
        }
        updateHud();
    }

    function updateGame(dt) {
        // Countdown timer
        state.timeLeft = Math.max(0, state.timeLeft - dt);
        if (state.timeLeft <= 0) {
            endGame("Time's Up!");
            return;
        }

        // Basket movement
        let dir = 0;
        if (state.keys.left) dir -= 1;
        if (state.keys.right) dir += 1;

        if (dir !== 0) {
            state.basket.x += dir * BASKET_SPEED * dt;
            state.basket.x = Math.max(
                8,
                Math.min(CANVAS_WIDTH - state.basket.width - 8, state.basket.x)
            );
        }

        // Item spawning
        state.spawnTimer += dt;
        if (state.spawnTimer >= state.nextSpawnDelay) {
            state.spawnTimer = 0;
            state.nextSpawnDelay =
                SPAWN_INTERVAL_MIN + Math.random() * (SPAWN_INTERVAL_MAX - SPAWN_INTERVAL_MIN);
            spawnItem();
        }

        // Update falling items & check collisions
        const b = state.basket;
        for (let i = state.items.length - 1; i >= 0; i -= 1) {
            const item = state.items[i];
            item.y += item.speed * dt;
            item.rotation += item.spin * dt;

            // Circle-to-rectangle collision with basket
            const closestX = Math.max(b.x, Math.min(item.x, b.x + b.width));
            const closestY = Math.max(b.y, Math.min(item.y, b.y + b.height));
            const dx = item.x - closestX;
            const dy = item.y - closestY;

            if (dx * dx + dy * dy <= item.radius * item.radius) {
                state.items.splice(i, 1);
                handleCollision(item);
                if (state.lives <= 0) {
                    endGame("Out of Lives!");
                    return;
                }
                continue;
            }

            // Remove items that fall past the bottom
            if (item.y - item.radius > CANVAS_HEIGHT + 10) {
                state.items.splice(i, 1);
            }
        }

        // Update floating score popups
        for (let i = state.popups.length - 1; i >= 0; i -= 1) {
            const p = state.popups[i];
            p.y -= 36 * dt;
            p.life -= dt;
            if (p.life <= 0) {
                state.popups.splice(i, 1);
            }
        }

        updateHud();
    }

    function drawStarShape(x, y, spikes, outerR, innerR, rotation, fillColor, strokeColor, glowColor) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rotation);
        ctx.shadowColor = glowColor;
        ctx.shadowBlur = 14;
        ctx.beginPath();

        let rot = (Math.PI / 2) * 3;
        const step = Math.PI / spikes;
        ctx.moveTo(0, -outerR);
        for (let i = 0; i < spikes; i += 1) {
            ctx.lineTo(Math.cos(rot) * outerR, Math.sin(rot) * outerR);
            rot += step;
            ctx.lineTo(Math.cos(rot) * innerR, Math.sin(rot) * innerR);
            rot += step;
        }
        ctx.closePath();
        ctx.fillStyle = fillColor;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = strokeColor;
        ctx.stroke();
        ctx.restore();
    }

    function drawBasket() {
        const b = state.basket;
        ctx.save();
        ctx.shadowColor = "#a855f7";
        ctx.shadowBlur = 18;

        const grad = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.height);
        grad.addColorStop(0, "#c084fc");
        grad.addColorStop(1, "#6d28d9");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(b.x, b.y, b.width, b.height, 10);
        ctx.fill();

        // Bright cyan top rim for clear catch target
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.roundRect(b.x + 4, b.y, b.width - 8, 5, 3);
        ctx.fill();
        ctx.restore();
    }

    function renderCanvas() {
        // Space background
        const bgGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
        bgGrad.addColorStop(0, "#050817");
        bgGrad.addColorStop(1, "#0d1330");
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        // Background stars
        bgStars.forEach((s) => {
            ctx.fillStyle = `rgba(226, 232, 240, ${s.alpha})`;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx.fill();
        });

        // Falling items
        state.items.forEach((item) => {
            if (item.type === "star") {
                drawStarShape(item.x, item.y, 5, item.radius, item.radius * 0.48, item.rotation, "#38bdf8", "#e0f2fe", "#38bdf8");
            } else if (item.type === "gold") {
                drawStarShape(item.x, item.y, 5, item.radius + 1, item.radius * 0.5, item.rotation, "#fbbf24", "#fef3c7", "#fbbf24");
            } else {
                drawStarShape(item.x, item.y, 8, item.radius, item.radius * 0.56, item.rotation, "#f43f5e", "#fecdd3", "#f43f5e");
            }
        });

        // Player basket
        drawBasket();

        // Score popups
        state.popups.forEach((p) => {
            ctx.save();
            ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
            ctx.font = "bold 16px 'Segoe UI', sans-serif";
            ctx.textAlign = "center";
            ctx.fillStyle = p.color;
            ctx.fillText(p.text, p.x, p.y);
            ctx.restore();
        });
    }

    function gameLoop(timestamp) {
        if (!state.isRunning || state.isPaused || state.isGameOver) {
            state.animationFrameId = null;
            return;
        }

        if (state.lastTimestamp === 0) {
            state.lastTimestamp = timestamp;
        }
        const dt = Math.min(0.05, (timestamp - state.lastTimestamp) / 1000);
        state.lastTimestamp = timestamp;

        updateGame(dt);
        renderCanvas();

        if (state.isRunning && !state.isPaused && !state.isGameOver) {
            state.animationFrameId = requestAnimationFrame(gameLoop);
        } else {
            state.animationFrameId = null;
        }
    }

    async function submitScore(playerName, score) {
        // Guard against duplicate score submissions for the same round
        if (state.scoreSubmitted || state.isSubmittingScore) {
            return;
        }
        state.isSubmittingScore = true;
        saveStatus.className = "save-status";
        saveStatus.textContent = "Saving score to database...";

        try {
            const response = await fetch("save_score.php", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    player_name: playerName,
                    score: score,
                }),
            });

            const result = await response.json();
            if (!response.ok || !result.success) {
                throw new Error(result.message || "Could not save score.");
            }

            state.scoreSubmitted = true;
            saveStatus.className = "save-status success";
            saveStatus.textContent = result.message || "Score saved to leaderboard!";
        } catch (err) {
            saveStatus.className = "save-status error";
            saveStatus.textContent =
                err.message || "Score could not be saved. Make sure Apache & MySQL are running.";
        } finally {
            state.isSubmittingScore = false;
        }
    }

    function endGame(reasonText) {
        state.isRunning = false;
        state.isPaused = false;
        state.isGameOver = true;
        stopAnimationLoop();
        pauseOverlay.hidden = true;

        gameoverReason.textContent = reasonText;
        goPlayerName.textContent = state.playerName;
        goFinalScore.textContent = String(state.score);

        showScreen("gameover");
        submitScore(state.playerName, state.score);
    }

    async function loadLeaderboard() {
        showScreen("leaderboard");
        lbLoading.hidden = false;
        lbError.hidden = true;
        lbEmpty.hidden = true;
        lbTableWrap.hidden = true;
        lbTbody.innerHTML = "";

        try {
            const response = await fetch("leaderboard.php", {
                cache: "no-store",
            });
            const result = await response.json();
            if (!response.ok || !result.success) {
                throw new Error(result.message || "Unable to fetch leaderboard.");
            }

            lbLoading.hidden = true;
            const rows = Array.isArray(result.scores) ? result.scores : [];

            if (rows.length === 0) {
                lbEmpty.hidden = false;
                return;
            }

            rows.forEach((entry, index) => {
                const tr = document.createElement("tr");
                const rank = index + 1;

                const rankTd = document.createElement("td");
                const badge = document.createElement("span");
                badge.className = `rank-badge ${rank <= 3 ? `rank-${rank}` : ""}`.trim();
                badge.textContent = `#${rank}`;
                rankTd.appendChild(badge);

                const nameTd = document.createElement("td");
                nameTd.textContent = entry.player_name;

                const scoreTd = document.createElement("td");
                scoreTd.textContent = String(entry.score);

                const dateTd = document.createElement("td");
                dateTd.textContent = entry.created_at_formatted || entry.created_at || "-";

                tr.append(rankTd, nameTd, scoreTd, dateTd);
                lbTbody.appendChild(tr);
            });

            lbTableWrap.hidden = false;
        } catch (err) {
            lbLoading.hidden = true;
            lbError.hidden = false;
            lbError.textContent =
                err.message || "Could not load leaderboard. Check Apache, MySQL, and database setup.";
        }
    }

    // Welcome form submission
    startForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const check = validatePlayerName(playerNameInput.value);
        if (!check.valid) {
            nameError.textContent = check.message;
            nameError.hidden = false;
            playerNameInput.focus();
            return;
        }
        nameError.hidden = true;
        state.playerName = check.value;
        playerNameInput.value = check.value;
        startGame();
    });

    // Keyboard controls
    window.addEventListener("keydown", (event) => {
        if (state.activeScreen !== "game") {
            return;
        }
        if (event.key === "ArrowLeft" || event.key === "a" || event.key === "A") {
            state.keys.left = true;
        } else if (event.key === "ArrowRight" || event.key === "d" || event.key === "D") {
            state.keys.right = true;
        } else if (event.key === " " || event.key === "p" || event.key === "P") {
            event.preventDefault();
            togglePause();
        }
    });

    window.addEventListener("keyup", (event) => {
        if (event.key === "ArrowLeft" || event.key === "a" || event.key === "A") {
            state.keys.left = false;
        } else if (event.key === "ArrowRight" || event.key === "d" || event.key === "D") {
            state.keys.right = false;
        }
    });

    // Touch / pointer buttons for mobile
    function bindHoldButton(button, directionKey) {
        const setPressed = (pressed) => {
            state.keys[directionKey] = pressed;
            button.classList.toggle("pressed", pressed);
        };

        button.addEventListener("pointerdown", (e) => {
            e.preventDefault();
            setPressed(true);
        });
        button.addEventListener("pointerup", () => setPressed(false));
        button.addEventListener("pointercancel", () => setPressed(false));
        button.addEventListener("pointerleave", () => setPressed(false));
    }

    bindHoldButton(touchLeftBtn, "left");
    bindHoldButton(touchRightBtn, "right");

    // Drag / tap directly on canvas for touch convenience
    canvas.addEventListener("pointermove", (event) => {
        if (!state.isRunning || state.isPaused || state.isGameOver) {
            return;
        }
        if (event.buttons === 1 || event.pointerType === "touch") {
            const rect = canvas.getBoundingClientRect();
            const scaleX = CANVAS_WIDTH / rect.width;
            const canvasX = (event.clientX - rect.left) * scaleX;
            state.basket.x = Math.max(
                8,
                Math.min(CANVAS_WIDTH - state.basket.width - 8, canvasX - state.basket.width / 2)
            );
        }
    });

    // Auto-pause when browser tab becomes hidden
    document.addEventListener("visibilitychange", () => {
        if (document.hidden && state.activeScreen === "game" && state.isRunning && !state.isPaused) {
            pauseGame("Paused automatically because the browser tab was hidden.");
        }
    });

    // Button listeners
    welcomeLeaderboardBtn.addEventListener("click", loadLeaderboard);
    pauseBtn.addEventListener("click", togglePause);
    resumeBtn.addEventListener("click", resumeGame);
    restartBtn.addEventListener("click", startGame);
    overlayRestartBtn.addEventListener("click", startGame);
    playAgainBtn.addEventListener("click", startGame);
    goLeaderboardBtn.addEventListener("click", loadLeaderboard);
    goHomeBtn.addEventListener("click", () => {
        stopAnimationLoop();
        state.isRunning = false;
        showScreen("welcome");
        playerNameInput.focus();
    });
    lbRefreshBtn.addEventListener("click", loadLeaderboard);
    lbBackBtn.addEventListener("click", () => {
        const target = state.previousScreen === "gameover" ? "gameover" : "welcome";
        showScreen(target);
    });
})();
