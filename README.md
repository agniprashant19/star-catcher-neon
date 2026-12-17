# Star Catcher – Neon Arcade

**Assignment:** IWT Assignment 2 – Design and Develop a Digital Game Using Web Technologies  
**Tech Stack:** HTML5, CSS3, Vanilla JavaScript, PHP 8+ (PDO), MySQL / MariaDB (XAMPP)

---

## 1. Overview
**Star Catcher – Neon Arcade** is a browser-based 2D arcade game where the player controls a glowing neon energy basket at the bottom of the screen to catch falling stars while dodging red obstacles. Each round lasts **60 seconds** and starts with **3 lives**. Scores are saved to a MySQL/MariaDB database through a PHP PDO backend and displayed on a Top 10 Leaderboard.

---

## 2. Game Rules & Scoring
| Item | Points | Life Effect |
| --- | --- | --- |
| Normal Star (Cyan) | +10 | No change |
| Golden Star (Gold) | +25 | No change |
| Red Obstacle (Spiked Mine) | -15 (minimum total score is 0) | -1 Life |

- Starting stats: **0 points**, **3 lives**, **60 seconds**.
- Game ends when the timer reaches **0** or lives reach **0**.
- Controls: **Left / Right Arrow keys** or **A / D**, **Space / P** to pause/resume, and on-screen touch buttons / canvas drag for mobile devices.
- Timer and movement pause automatically when paused by the user or when the browser tab becomes hidden.

---

## 3. Project Files
- `index.php` – Main HTML5 application containing the 4 screens (Welcome, Gameplay, Game Over, Leaderboard).
- `style.css` – Responsive dark-navy & purple neon arcade stylesheet.
- `script.js` – Vanilla JS game loop (`requestAnimationFrame`), collision detection, timer, pause handling, and `fetch()` calls to PHP endpoints.
- `config.php` – Database configuration (supports environment variables or XAMPP defaults) and PDO connection helper.
- `save_score.php` – `POST` JSON endpoint that validates player name & score and inserts into MySQL using PDO prepared statements.
- `leaderboard.php` – `GET` JSON endpoint returning the Top 10 saved scores.
- `database.sql` – SQL script to create `star_catcher_db` and the `scores` table.
- `README.md` – Project documentation, setup guide, security note, and deployment steps.
- `report.html` – Printable college assignment report (ready for Print → Save as PDF).

---

## 4. Local Setup Instructions (Windows + XAMPP)
1. **Install XAMPP** (if not already installed):
   - Download XAMPP for Windows (PHP 8+) from the official website: `https://www.apachefriends.org/`
   - Install to the default folder `C:\xampp`.
2. **Copy the project folder**:
   - Copy this entire project folder into `C:\xampp\htdocs\star-catcher\`.
3. **Start Apache and MySQL**:
   - Open **XAMPP Control Panel**.
   - Click **Start** next to **Apache**.
   - Click **Start** next to **MySQL**.
   - *(Note: If another MySQL service such as `MySQL80` is already using port `3306`, either stop that service in Windows Services or configure XAMPP MySQL / `config.php` accordingly.)*
4. **Import the database**:
   - Open `http://localhost/phpmyadmin/` in your browser.
   - Click **Import** in the top menu.
   - Choose `database.sql` from `C:\xampp\htdocs\star-catcher\database.sql` and click **Import** / **Go**.
   - Confirm that database `star_catcher_db` and table `scores` are created.
5. **Run the game**:
   - Open `http://localhost/star-catcher/` in your browser.

---

## 5. Security & Academic Prototype Note
- **Client-side score limitation:** In this browser game, the score is calculated in `script.js` and sent to `save_score.php` via `fetch()`. Because any user can inspect or modify browser JavaScript or send custom HTTP requests via Developer Tools, **browser scores can be manipulated**. This project is built as an **IWT college prototype** to demonstrate HTML5 Canvas, JavaScript state management, and PHP/PDO database integration—not as a cheat-proof competitive tournament system.
- **Server-side protections implemented:**
  - `save_score.php` validates `POST` JSON input, enforces string length/characters for `player_name`, strictly checks that `score` is an integer between `0` and `10000`, and uses **PDO prepared statements** to prevent SQL injection.
  - Database errors are caught and logged privately on the server (`error_log`), returning a generic JSON error without exposing passwords or stack traces.
  - `config.php` reads credentials from environment variables (`STAR_CATCHER_DB_HOST`, `STAR_CATCHER_DB_PORT`, `STAR_CATCHER_DB_NAME`, `STAR_CATCHER_DB_USER`, `STAR_CATCHER_DB_PASS`) with local XAMPP defaults, so production secrets do not need to be hardcoded or committed.
- **Local XAMPP safety:** Do not expose local XAMPP Apache or MySQL ports to the public internet.

---

## 6. Deployment to PHP + MySQL Hosting
> Note: `http://localhost/star-catcher/` only works on your own computer and is **not** a public link. Static hosts such as **GitHub Pages alone cannot run PHP or MySQL**.

To host this project publicly, use a PHP 8+ & MySQL/MariaDB hosting provider (e.g., InfinityFree, 000webhost alternatives, Hostinger, Render/Railway with PHP+MySQL, or a VPS):
1. Create a MySQL database and database user in your hosting control panel (cPanel / hPanel).
2. Open the host's **phpMyAdmin**, select your newly created database, and import `database.sql` (remove or adjust `CREATE DATABASE` / `USE` lines if the host assigns a prefixed database name).
3. Update `config.php` (or set server environment variables `STAR_CATCHER_DB_HOST`, `STAR_CATCHER_DB_PORT`, `STAR_CATCHER_DB_NAME`, `STAR_CATCHER_DB_USER`, `STAR_CATCHER_DB_PASS`) with your hosting database credentials. Never commit real hosting passwords to a public GitHub repository.
4. Upload all project files (`index.php`, `style.css`, `script.js`, `config.php`, `save_score.php`, `leaderboard.php`, etc.) to `public_html/` (or your web root).
5. Visit your live HTTPS URL and test saving a score and loading the leaderboard.
