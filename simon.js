/* ===================================================
   SIMON SAYS — NEON EDITION  |  simon.js
   =================================================== */

// ─── State ────────────────────────────────────────
let game_sequence = [];
let user_sequence = [];
let btns          = ["first", "second", "third", "fourth"];
let game_start    = false;
let level         = 0;
let highscore     = 0;
let isAnimating   = false;   // blocks user clicks during Simon's turn

// ─── DOM refs ─────────────────────────────────────
const h2           = document.getElementById("level");
const statusRing   = document.getElementById("status-ring");
const hsDisplay    = document.getElementById("highscore-display");
const scoreDisplay = document.getElementById("score-display");
const hintEl       = document.getElementById("hint");
const mainBox      = document.getElementById("main-box");

// ─── Sounds ───────────────────────────────────────
const sndClick    = document.getElementById("sound-click");
const sndLevel    = document.getElementById("sound-level");
const sndGameover = document.getElementById("sound-gameover");

function playSound(audioEl) {
    if (!audioEl) return;
    audioEl.pause();
    audioEl.currentTime = 0;
    audioEl.play().catch(() => {}); // ignore autoplay policy errors silently
}

// ─── Particle background ──────────────────────────
(function spawnParticles() {
    const container = document.getElementById("particles");
    const colors    = ["#7B2FBE", "#BE2F7B", "#2FBE7B", "#2F7BBE", "#00f5ff", "#ffd700"];
    for (let i = 0; i < 30; i++) {
        const p = document.createElement("div");
        p.className = "particle";
        const size  = Math.random() * 6 + 2;
        const left  = Math.random() * 100;
        const delay = Math.random() * 12;
        const dur   = Math.random() * 10 + 8;
        const color = colors[Math.floor(Math.random() * colors.length)];
        p.style.cssText = `
            width:${size}px; height:${size}px;
            left:${left}%;
            background:${color};
            box-shadow: 0 0 ${size * 2}px ${color};
            animation-duration:${dur}s;
            animation-delay:${delay}s;
        `;
        container.appendChild(p);
    }
})();

// ─── Start game ───────────────────────────────────
document.addEventListener("keypress", startIfIdle);

function startIfIdle() {
    if (!game_start) {
        game_start = true;
        hintEl.style.display = "none";
        statusRing.classList.add("active");
        nextLevel();
    }
}

// ─── Level logic ──────────────────────────────────
function nextLevel() {
    user_sequence = [];
    level++;
    updateScore();
    h2.innerText = `— LEVEL  ${level} —`;

    // Pick a random button and add to sequence
    const randomIndex  = Math.floor(Math.random() * 4);
    const randomClass  = btns[randomIndex];
    game_sequence.push(randomClass);

    // Play back the full sequence with delays
    playSequence();
}

function playSequence() {
    isAnimating = true;
    let i = 0;
    const interval = setInterval(() => {
        const btn = document.querySelector(`.${game_sequence[i]}`);
        simonFlash(btn);
        i++;
        if (i >= game_sequence.length) {
            clearInterval(interval);
            // Allow user input after sequence finishes
            setTimeout(() => { isAnimating = false; }, 600);
        }
    }, 700);
}

// ─── Flash helpers ────────────────────────────────
function simonFlash(btn) {
    btn.classList.add("flash-game");
    setTimeout(() => btn.classList.remove("flash-game"), 350);
}

function userFlash(btn) {
    btn.classList.add("flash-user");
    setTimeout(() => btn.classList.remove("flash-user"), 150);
}

// ─── Button click handler ─────────────────────────
const buttons = document.querySelectorAll(".btn");
buttons.forEach(btn => btn.addEventListener("click", btnPress));

function btnPress() {
    if (!game_start || isAnimating) return;

    const btn       = this;
    const userClass = btn.getAttribute("id");

    // Play click sound
    playSound(sndClick);
    userFlash(btn);

    user_sequence.push(userClass);
    checkAnswer(user_sequence.length - 1);
}

// ─── Answer checker ───────────────────────────────
function checkAnswer(idx) {
    if (game_sequence[idx] === user_sequence[idx]) {
        // Correct so far
        if (user_sequence.length === game_sequence.length) {
            // Completed the level!
            isAnimating = true;
            h2.innerText = `✓ LEVEL ${level} CLEARED!`;

            // Play level-up sound
            playSound(sndLevel);

            // Celebration ring pulse
            statusRing.classList.add("level-up-animate");
            setTimeout(() => statusRing.classList.remove("level-up-animate"), 700);

            setTimeout(nextLevel, 1200);
        }
    } else {
        // Wrong — game over
        gameOver();
    }
}

// ─── Game over ────────────────────────────────────
function gameOver() {
    // Play losing sound
    playSound(sndGameover);

    // Update highscore
    if (level > highscore) {
        highscore = level;
        hsDisplay.innerText = highscore;
    }

    // Visual feedback
    h2.innerHTML = `✕ GAME OVER &nbsp;|&nbsp; SCORE: ${level - 1}<br><small>Press any key to try again</small>`;
    statusRing.classList.remove("active");
    statusRing.classList.add("gameover");
    document.body.classList.add("gameover-flash", "gameover-bg");

    setTimeout(() => {
        document.body.classList.remove("gameover-flash", "gameover-bg");
    }, 600);

    reset();
}

// ─── Reset ────────────────────────────────────────
function reset() {
    game_start     = false;
    game_sequence  = [];
    user_sequence  = [];
    level          = 0;
    isAnimating    = false;
    updateScore();
    hintEl.style.display = "block";

    // Listen for restart
    document.addEventListener("keypress", startIfIdle, { once: true });
}

// ─── Score display ────────────────────────────────
function updateScore() {
    scoreDisplay.innerText = level;
}

// Also allow clicking the board area to start (mobile-friendly)
mainBox.addEventListener("click", startIfIdle);
