const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let gravity = 0.5;
let jumpStrength = -15;
let platformHeight = 10;

let score = 0;
let platforms = [];
let keys = { left: false, right: false };

// 🎨 Lista kolorów platform co 500 pkt
const platformColors = ["#8B4513", "#228B22", "#1E90FF", "#DAA520", "#800080", "#FF4500"];

let frog = {
    x: canvas.width / 2,
    y: canvas.height - 100,
    width: 40,
    height: 40,
    color: "green",
    vx: 0,
    vy: 0,
    onPlatform: false
};

// 📉 Platform width zmniejsza się co 500 punktów
function getCurrentPlatformWidth() {
    const minWidth = 40;
    const maxWidth = 80;
    const difficultyStep = 500;
    let shrinkFactor = Math.floor(score / difficultyStep);
    let width = maxWidth - shrinkFactor * 5;
    return Math.max(width, minWidth);
}

// 🎨 Zmiana koloru platform co 500 pkt
function getPlatformColor() {
    const difficultyStep = 500;
    let index = Math.floor(score / difficultyStep) % platformColors.length;
    return platformColors[index];
}

function drawBackground() {
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawFrog() {
    ctx.fillStyle = frog.color;
    ctx.beginPath();
    ctx.ellipse(frog.x + frog.width / 2, frog.y + frog.height / 2, 20, 20, 0, 0, Math.PI * 2);
    ctx.fill();
}

function createPlatform(x, y, isGround = false) {
    return {
        x,
        y,
        width: getCurrentPlatformWidth(),
        height: platformHeight,
        color: getPlatformColor(),
        isGround
    };
}

function generateInitialPlatforms() {
    platforms = [];

    const centerX = canvas.width / 2 - getCurrentPlatformWidth() / 2;
    const centerY = canvas.height / 2 + 50;
    platforms.push(createPlatform(centerX, centerY, false));

    platforms.push(createPlatform(0, canvas.height - 20, true));

    for (let i = 1; i <= 10; i++) {
        const randomX = getRandomPlatformX();
        const randomY = canvas.height - i * getPlatformSpacingY();
        platforms.push(createPlatform(randomX, randomY));
    }
}

// 🖥️ Odstępy między platformami pionowo (mniejsze na komputerze)
function getPlatformSpacingY() {
    return window.innerWidth > 768 ? 70 : 100;
}

// 🖥️ Ograniczenie losowania X – na komputerze węższy obszar
function getRandomPlatformX() {
    const width = getCurrentPlatformWidth();
    const maxX = window.innerWidth > 768 ? canvas.width * 0.7 : canvas.width - width;
    return Math.random() * (maxX - width);
}

function drawPlatforms() {
    platforms.forEach(p => {
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.width, p.height);
    });
}

function updateFrog() {
    if (!('ontouchstart' in window)) {
        if (keys.left) {
            frog.vx = -5;
        } else if (keys.right) {
            frog.vx = 5;
        } else {
            frog.vx = 0;
        }
    }

    frog.vy += gravity;
    frog.y += frog.vy;
    frog.x += frog.vx;

    if (frog.x < 0) frog.x = 0;
    if (frog.x + frog.width > canvas.width) frog.x = canvas.width - frog.width;

    frog.onPlatform = false;
    platforms.forEach(p => {
        if (
            frog.vy > 0 &&
            frog.x + frog.width > p.x &&
            frog.x < p.x + p.width &&
            frog.y + frog.height > p.y &&
            frog.y + frog.height < p.y + p.height + 5
        ) {
            frog.vy = jumpStrength;
            frog.onPlatform = true;
            if (!p.isGround) score += 10;
        }
    });

    if (frog.y < canvas.height / 2) {
        let dy = canvas.height / 2 - frog.y;
        frog.y = canvas.height / 2;
        platforms.forEach(p => p.y += dy);
        score += Math.floor(dy / 10);
    }

    if (frog.y > window.innerHeight + 100) {
        frog.vx = 0;
        frog.vy = 0;
        frog.x = window.innerWidth / 2;
        frog.y = window.innerHeight / 2;
        generateInitialPlatforms();
    }

    platforms = platforms.filter(p => p.y < canvas.height + 200);

    let highestPlatformY = platforms.reduce((minY, p) => Math.min(minY, p.y), canvas.height);
    while (highestPlatformY > 0) {
        const newPlatformX = getRandomPlatformX();
        const newPlatformY = highestPlatformY - getPlatformSpacingY();
        platforms.push(createPlatform(newPlatformX, newPlatformY));
        highestPlatformY = newPlatformY;
    }
}

function drawScore() {
    ctx.fillStyle = "white";
    ctx.font = "32px Arial";
    ctx.strokeStyle = "black";
    ctx.lineWidth = 2;
    ctx.strokeText("Wynik: " + score, 20, 40);
    ctx.fillText("Wynik: " + score, 20, 40);
}

function gameLoop() {
    drawBackground();
    drawPlatforms();
    updateFrog();
    drawFrog();
    drawScore();
    requestAnimationFrame(gameLoop);
}

// 📱 Dotyk
canvas.addEventListener("touchstart", (e) => {
    const x = e.touches[0].clientX;
    if (x < canvas.width / 2) {
        frog.vx = -5;
    } else {
        frog.vx = 5;
    }
    if (frog.onPlatform) {
        frog.vy = jumpStrength;
    }
});

canvas.addEventListener("touchend", () => {
    frog.vx = 0;
});

// 🖥️ Klawiatura
window.addEventListener("keydown", (e) => {
    if (e.key === "a" || e.key === "A" || e.key === "ArrowLeft") {
        keys.left = true;
    }
    if (e.key === "d" || e.key === "D" || e.key === "ArrowRight") {
        keys.right = true;
    }
    if ((e.key === "w" || e.key === "W" || e.key === " " || e.key === "ArrowUp") && frog.onPlatform) {
        frog.vy = jumpStrength;
    }
});

window.addEventListener("keyup", (e) => {
    if (e.key === "a" || e.key === "A" || e.key === "ArrowLeft") {
        keys.left = false;
    }
    if (e.key === "d" || e.key === "D" || e.key === "ArrowRight") {
        keys.right = false;
    }
});

// 🤳 Akcelerometr
if (window.DeviceOrientationEvent) {
    window.addEventListener("deviceorientation", (e) => {
        const tilt = e.gamma;
        if (tilt < -5) {
            frog.vx = -5;
        } else if (tilt > 5) {
            frog.vx = 5;
        } else {
            frog.vx = 0;
        }
    });
}

generateInitialPlatforms();
gameLoop();
