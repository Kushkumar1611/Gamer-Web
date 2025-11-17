
// --- General Website Scripts ---

const menuBtn = document.getElementById('menu-btn');
const offcanvas = document.getElementById('offcanvas');
const closeBtn = document.getElementById('close-btn');
const overlay = document.getElementById('overlay');
function openMenu() {
    offcanvas.classList.remove('-translate-x-full');
    overlay.classList.remove('hidden');
}
function closeMenu() {
    offcanvas.classList.add('-translate-x-full');
    overlay.classList.add('hidden');
}
menuBtn.addEventListener('click', openMenu);
closeBtn.addEventListener('click', closeMenu);
overlay.addEventListener('click', closeMenu);

// Smooth Scroll Navigation
function navigateToSection(sectionId) {
    const element = document.getElementById(sectionId);
    if (element) {
        window.scrollTo({
            top: element.offsetTop - document.querySelector('header').offsetHeight,
            behavior: 'smooth'
        });
    }
}

// Contact Form Transmission Status
function showTransmission() {
    const statusDiv = document.getElementById('transmission-status');
    statusDiv.classList.remove('hidden');
    setTimeout(() => {
        statusDiv.classList.add('hidden');
    }, 5000);
}

// Scroll Reveal Animation Logic
const scrollElements = document.querySelectorAll('.scroll-reveal');

const elementInView = (el, dividend = 1) => {
    const elementTop = el.getBoundingClientRect().top;
    return (
        elementTop <=
        (window.innerHeight || document.documentElement.clientHeight) / dividend
    );
};

const displayScrollElement = (element) => {
    element.classList.add('visible');
};

const handleScrollAnimation = () => {
    scrollElements.forEach((el) => {
        if (elementInView(el, 1.25)) {
            displayScrollElement(el);
        }
    });
};

window.addEventListener('scroll', handleScrollAnimation);
// Run on load to reveal elements already in view
handleScrollAnimation(); 

// --- Asteroid Dodger Game Logic ---
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const BASE_WIDTH = 600;
const BASE_HEIGHT = 400;
let scaleX = 1, scaleY = 1;

// Resize handler
function resizeCanvas() {
const container = canvas.parentElement;
canvas.width = container.offsetWidth;
canvas.height = container.offsetHeight;
scaleX = canvas.width / BASE_WIDTH;
scaleY = canvas.height / BASE_HEIGHT;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

// Load images
const playerImg = new Image();
playerImg.src = "assets/player.png"; // 🔹 replace with your player image path

const asteroidImg = new Image();
asteroidImg.src = "assets/asteroid.png"; // 🔹 replace with your asteroid image path

// Game state
let player, asteroids, score, gameRunning;

// Player setup
function initPlayer() {
player = {
    x: BASE_WIDTH / 2 - 20,
    y: BASE_HEIGHT - 60,
    width: 40,
    height: 40,
    speed: 5
};
}

// Input
const keys = {};
document.addEventListener("keydown", e => keys[e.key] = true);
document.addEventListener("keyup", e => keys[e.key] = false);

// Mouse movement → player follows cursor
canvas.addEventListener("mousemove", e => {
const rect = canvas.getBoundingClientRect();
const mouseX = (e.clientX - rect.left) / scaleX;
const mouseY = (e.clientY - rect.top) / scaleY;
player.x = mouseX - player.width / 2;
player.y = mouseY - player.height / 2;
});

// On-screen buttons
const btns = document.querySelectorAll(".moveBtn");
btns.forEach(btn => {
btn.addEventListener("mousedown", () => keys[btn.dataset.dir] = true);
btn.addEventListener("mouseup", () => keys[btn.dataset.dir] = false);
btn.addEventListener("touchstart", e => {
    e.preventDefault();
    keys[btn.dataset.dir] = true;
});
btn.addEventListener("touchend", e => {
    e.preventDefault();
    keys[btn.dataset.dir] = false;
});
});

// Start game
function startGame() {
initPlayer();
asteroids = [];
score = 0;
gameRunning = true;

document.getElementById("score").textContent = score;
document.getElementById("startGameBtn").classList.add("hidden");
document.getElementById("restartGameBtn").classList.add("hidden");

gameLoop();
}

document.getElementById("startGameBtn").addEventListener("click", startGame);
document.getElementById("restartGameBtn").addEventListener("click", startGame);

// Draw player (with image)
function drawPlayer() {
ctx.drawImage(
    playerImg,
    player.x * scaleX,
    player.y * scaleY,
    player.width * scaleX,
    player.height * scaleY
);
}

// Move player
function movePlayer() {
if (keys["ArrowLeft"] || keys["a"] || keys["left"]) player.x -= player.speed;
if (keys["ArrowRight"] || keys["d"] || keys["right"]) player.x += player.speed;
if (keys["ArrowUp"] || keys["w"] || keys["up"]) player.y -= player.speed;
if (keys["ArrowDown"] || keys["s"] || keys["down"]) player.y += player.speed;

// Boundaries
if (player.x < 0) player.x = 0;
if (player.x + player.width > BASE_WIDTH) player.x = BASE_WIDTH - player.width;
if (player.y < 0) player.y = 0;
if (player.y + player.height > BASE_HEIGHT) player.y = BASE_HEIGHT - player.height;
}

// Asteroids
function spawnAsteroid() {
const size = 20 + Math.random() * 20;
asteroids.push({
    x: Math.random() * (BASE_WIDTH - size),
    y: -size,
    size: size,
    speed: 2 + Math.random() * 3
});
}

function drawAsteroid(a) {
ctx.drawImage(
    asteroidImg,
    a.x * scaleX,
    a.y * scaleY,
    a.size * ((scaleX + scaleY) / 2),
    a.size * ((scaleX + scaleY) / 2)
);
}

function moveAsteroids() {
for (let a of asteroids) {
    a.y += a.speed;
}
asteroids = asteroids.filter(a => a.y < BASE_HEIGHT + a.size);
}

// Collision detection
function checkCollisions() {
for (let a of asteroids) {
    if (
    player.x < a.x + a.size &&
    player.x + player.width > a.x &&
    player.y < a.y + a.size &&
    player.y + player.height > a.y
    ) {
    gameOver();
    return;
    }
}
}

// Game Over
function gameOver() {
gameRunning = false;
ctx.fillStyle = "rgba(0,0,0,0.5)";
ctx.fillRect(0, 0, canvas.width, canvas.height);

ctx.fillStyle = "white";
ctx.font = `${40 * ((scaleX + scaleY) / 2)}px Arial`;
ctx.textAlign = "center";
ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2);

document.getElementById("restartGameBtn").classList.remove("hidden");
}

// Main loop
function gameLoop() {
if (!gameRunning) return;

ctx.clearRect(0, 0, canvas.width, canvas.height);

movePlayer();
moveAsteroids();

if (Math.random() < 0.02) spawnAsteroid();

drawPlayer();
for (let a of asteroids) drawAsteroid(a);

checkCollisions();

score++;
document.getElementById("score").textContent = score;

requestAnimationFrame(gameLoop);
}