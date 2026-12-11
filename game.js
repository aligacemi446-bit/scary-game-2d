
/* ==========================================
   THE WHISPERING HALL
   Complete Game
   Animated Player + Monster
========================================== */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const WIDTH = 800;
const HEIGHT = 520;
const TILE = 40;

const ROWS = 13;
const COLS = 20;
const FRAME_COUNT = 4;

// ==========================================
// SPRITES
// ==========================================

const playerSprite = new Image();
const monsterSprite = new Image();

playerSprite.src = "player-sprites.png";
monsterSprite.src = "monster-sprites.png";

let playerSpriteReady = false;
let monsterSpriteReady = false;

let playerFrameWidth = 64;
let playerFrameHeight = 64;

let monsterFrameWidth = 128;
let monsterFrameHeight = 128;

// ==========================================
// GAME STATE
// ==========================================

let player;
let monster;

let keys = {};

let collected = 0;
let started = false;
let gameOver = false;
let won = false;
let monsterActive = false;

let elapsed = 0;
let animationTime = 0;
let fogTime = 0;
let monsterPathTimer = 0;
let lastTime = 0;

// ==========================================
// HTML ELEMENTS
// ==========================================

const menu = document.getElementById("menu");
const menuTitle = document.getElementById("menuTitle");
const menuText = document.getElementById("menuText");
const startButton = document.getElementById("startButton");
const pageCounter = document.getElementById("pages");
const statusText = document.getElementById("status");

// ==========================================
// MAP
// ==========================================

const map = [
    "####################",
    "#P....#......#.....#",
    "#.##..#.####.#.###.#",
    "#....##....#.#...#.#",
    "####....##.#.###.#.#",
    "#....##....#.....#.#",
    "#.####.######.####.#",
    "#......#....#......#",
    "#.######.##.####.#.#",
    "#...........#....#E#",
    "#.####......#......#",
    "#..................#",
    "####################"
];

// ==========================================
// PAGES
// ==========================================

const pages = [
    { x: 3, y: 3, found: false },
    { x: 14, y: 5, found: false },
    { x: 2, y: 9, found: false }
];

// ==========================================
// DARKNESS CANVAS
// ==========================================

const darknessCanvas = document.createElement("canvas");
darknessCanvas.width = WIDTH;
darknessCanvas.height = HEIGHT;

const darknessCtx = darknessCanvas.getContext("2d");

// ==========================================
// SPRITE LOADING
// ==========================================

playerSprite.onload = () => {
    playerSpriteReady = true;

    playerFrameWidth = Math.floor(
        playerSprite.naturalWidth / FRAME_COUNT
    );

    playerFrameHeight = Math.floor(
        playerSprite.naturalHeight / FRAME_COUNT
    );

    console.log(
        "Player sprite loaded:",
        playerSprite.naturalWidth,
        playerSprite.naturalHeight,
        "Frame:",
        playerFrameWidth,
        playerFrameHeight
    );

    drawGame();
};

playerSprite.onerror = () => {
    console.error(
        "Player image not found. Check player-sprites.png"
    );
};

monsterSprite.onload = () => {
    monsterSpriteReady = true;

    monsterFrameWidth = Math.floor(
        monsterSprite.naturalWidth / FRAME_COUNT
    );

    monsterFrameHeight = Math.floor(
        monsterSprite.naturalHeight / FRAME_COUNT
    );

    console.log(
        "Monster sprite loaded:",
        monsterSprite.naturalWidth,
        monsterSprite.naturalHeight
    );

    drawGame();
};

monsterSprite.onerror = () => {
    console.error(
        "Monster image not found. Check monster-sprites.png"
    );
};

// ==========================================
// DIRECTIONS
// Row 0 = Front
// Row 1 = Left
// Row 2 = Right
// Row 3 = Back
// ==========================================

const playerDirections = {
    down: 0,
    left: 1,
    right: 2,
    up: 3
};

const monsterDirections = {
    down: 0,
    left: 1,
    right: 2,
    up: 3
};

// ==========================================
// RESET GAME
// ==========================================

function resetGame() {
    player = {
        x: 60,
        y: 60,
        radius: 10,
        speed: 145,
        direction: "down",
        moving: false
    };

    monster = {
        x: 17 * TILE + 20,
        y: 11 * TILE + 20,
        speed: 47,
        path: [],
        direction: "down",
        moving: false
    };

    pages.forEach(page => {
        page.found = false;
    });

    collected = 0;
    monsterActive = false;
    gameOver = false;
    won = false;

    elapsed = 0;
    animationTime = 0;
    fogTime = 0;
    monsterPathTimer = 0;

    keys = {};

    updateHUD();
}

// ==========================================
// HUD
// ==========================================

function updateHUD() {
    if (pageCounter) {
        pageCounter.textContent =
            `PAGES ${collected} / 3`;
    }

    if (!statusText) return;

    if (won) {
        statusText.textContent = "YOU ESCAPED";
    } else if (gameOver) {
        statusText.textContent = "YOU WERE FOUND";
    } else if (monsterActive) {
        statusText.textContent =
            "SOMETHING IS FOLLOWING YOU";
    } else {
        statusText.textContent =
            "FIND THE LOST PAGES";
    }
}

// ==========================================
// RANDOM TILE DETAIL
// ==========================================

function seeded(x, y, salt = 0) {
    const value = Math.sin(
        x * 127.1 + y * 311.7 + salt * 74.7
    ) * 43758.5453;

    return value - Math.floor(value);
}

// ==========================================
// COLLISION
// ==========================================

function isWall(x, y) {
    const col = Math.floor(x / TILE);
    const row = Math.floor(y / TILE);

    if (
        row < 0 ||
        row >= map.length ||
        col < 0 ||
        col >= map[row].length
    ) {
        return true;
    }

    return map[row][col] === "#";
}

function canMove(x, y) {
    const r = player.radius - 2;

    return (
        !isWall(x - r, y - r) &&
        !isWall(x + r, y - r) &&
        !isWall(x - r, y + r) &&
        !isWall(x + r, y + r)
    );
}

// ==========================================
// PLAYER MOVEMENT
// ==========================================

function movePlayer(dt) {
    let dx = 0;
    let dy = 0;

    if (keys["w"] || keys["arrowup"]) dy--;
    if (keys["s"] || keys["arrowdown"]) dy++;
    if (keys["a"] || keys["arrowleft"]) dx--;
    if (keys["d"] || keys["arrowright"]) dx++;

    player.moving = dx !== 0 || dy !== 0;

    if (dx !== 0 && dy !== 0) {
        dx *= 0.7071;
        dy *= 0.7071;
    }

    if (Math.abs(dx) > Math.abs(dy)) {
        player.direction = dx > 0 ? "right" : "left";
    } else if (dy !== 0) {
        player.direction = dy > 0 ? "down" : "up";
    }

    const amount = player.speed * dt;

    if (canMove(player.x + dx * amount, player.y)) {
        player.x += dx * amount;
    }

    if (canMove(player.x, player.y + dy * amount)) {
        player.y += dy * amount;
    }
}

// ==========================================
// FLOOR
// ==========================================

function drawFloor(x, y) {
    const px = x * TILE;
    const py = y * TILE;

    const variation = seeded(x, y);

    const shades = [
        "#211d20",
        "#252024",
        "#201b1e",
        "#292326"
    ];

    ctx.fillStyle =
        shades[Math.floor(variation * shades.length)];

    ctx.fillRect(px, py, TILE, TILE);

    ctx.strokeStyle = "rgba(0,0,0,0.25)";
    ctx.lineWidth = 1;

    ctx.strokeRect(
        px + 1,
        py + 1,
        TILE - 2,
        TILE - 2
    );

    if (variation > 0.48) {
        ctx.strokeStyle = "rgba(130,110,100,0.12)";

        ctx.beginPath();
        ctx.moveTo(px + 7, py + 12);
        ctx.lineTo(px + 17, py + 18);
        ctx.lineTo(px + 11, py + 27);
        ctx.stroke();
    }

    if (variation > 0.78) {
        ctx.fillStyle = "rgba(110,85,75,0.16)";
        ctx.fillRect(px + 26, py + 8, 5, 2);
        ctx.fillRect(px + 10, py + 33, 7, 2);
    }
}

// ==========================================
// WALL
// ==========================================

function drawWall(x, y) {
    const px = x * TILE;
    const py = y * TILE;

    const variation = seeded(x, y, 4);

    const shades = [
        "#343036",
        "#3b3439",
        "#302c32",
        "#40383c"
    ];

    ctx.fillStyle =
        shades[Math.floor(variation * shades.length)];

    ctx.fillRect(px, py, TILE, TILE);

    ctx.strokeStyle = "rgba(0,0,0,0.48)";
    ctx.lineWidth = 2;

    ctx.beginPath();

    ctx.moveTo(px, py + 20);
    ctx.lineTo(px + TILE, py + 20);

    ctx.moveTo(px + 20, py);
    ctx.lineTo(px + 20, py + 20);

    ctx.moveTo(px + 12, py + 20);
    ctx.lineTo(px + 12, py + TILE);

    ctx.stroke();

    ctx.fillStyle = "rgba(160,145,140,0.09)";
    ctx.fillRect(px + 2, py + 2, TILE - 4, 3);

    if (variation > 0.45) {
        ctx.strokeStyle = "rgba(10,8,12,0.8)";
        ctx.lineWidth = 1.5;

        ctx.beginPath();
        ctx.moveTo(px + 25, py + 3);
        ctx.lineTo(px + 22, py + 12);
        ctx.lineTo(px + 28, py + 18);
        ctx.lineTo(px + 25, py + 27);
        ctx.stroke();
    }

    ctx.fillStyle = "rgba(0,0,0,0.18)";
    ctx.fillRect(px, py + TILE - 4, TILE, 4);
    ctx.fillRect(px + TILE - 3, py, 3, TILE);
}

// ==========================================
// DRAW MAP
// ==========================================

function drawMap() {
    for (let y = 0; y < map.length; y++) {
        for (let x = 0; x < map[y].length; x++) {
            if (map[y][x] === "#") {
                drawWall(x, y);
            } else {
                drawFloor(x, y);
            }
        }
    }
}

// ==========================================
// PAGES
// ==========================================

function drawPages() {
    pages.forEach(page => {
        if (page.found) return;

        const x = page.x * TILE + 20;
        const y = page.y * TILE + 20;

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-0.1);

        ctx.fillStyle = "rgba(0,0,0,0.55)";
        ctx.fillRect(-8, -11, 19, 25);

        ctx.fillStyle = "#c8b995";
        ctx.fillRect(-9, -13, 18, 26);

        ctx.fillStyle = "#e2d4ae";
        ctx.fillRect(-7, -11, 14, 22);

        ctx.fillStyle = "#665447";

        for (let i = 0; i < 4; i++) {
            ctx.fillRect(
                -5,
                -7 + i * 5,
                10 - (i % 2) * 3,
                1
            );
        }

        ctx.fillStyle = "#a18d6d";

        ctx.beginPath();
        ctx.moveTo(3, -11);
        ctx.lineTo(7, -11);
        ctx.lineTo(7, -7);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
    });
}

// ==========================================
// COLLECT PAGES
// ==========================================

function collectPages() {
    pages.forEach(page => {
        if (page.found) return;

        const x = page.x * TILE + 20;
        const y = page.y * TILE + 20;

        const distance = Math.hypot(
            player.x - x,
            player.y - y
        );

        if (distance < 23) {
            page.found = true;
            collected++;

            if (collected === 1) {
                monsterActive = true;
            }

            updateHUD();
        }
    });
}

// ==========================================
// EXIT
// ==========================================

function drawExit() {
    const x = 18 * TILE;
    const y = 9 * TILE;

    const unlocked = collected === 3;

    ctx.fillStyle = unlocked ? "#40232a" : "#25191e";
    ctx.fillRect(x + 5, y + 3, 30, 35);

    ctx.strokeStyle = unlocked ? "#c14b50" : "#655054";
    ctx.lineWidth = 2;

    ctx.strokeRect(x + 5, y + 3, 30, 35);

    ctx.fillStyle = unlocked ? "#9b3039" : "#46343a";
    ctx.fillRect(x + 10, y + 8, 20, 30);

    ctx.fillStyle = "#d4b67b";

    ctx.beginPath();
    ctx.arc(x + 26, y + 22, 2, 0, Math.PI * 2);
    ctx.fill();

    if (unlocked) {
        ctx.save();

        ctx.shadowColor = "#d13a45";
        ctx.shadowBlur = 15;

        ctx.strokeStyle = "rgba(210,55,65,0.8)";
        ctx.strokeRect(x + 2, y, 36, 40);

        ctx.restore();
    }
}

// ==========================================
// GENERIC SPRITE DRAWING
// ==========================================

function drawSprite(
    image,
    frameWidth,
    frameHeight,
    direction,
    frame,
    x,
    y,
    width,
    height
) {
    if (
        !image.complete ||
        image.naturalWidth === 0 ||
        frameWidth <= 0 ||
        frameHeight <= 0
    ) {
        return false;
    }

    const col = frame % FRAME_COUNT;
    const row = direction % FRAME_COUNT;

    const sourceX = col * frameWidth;
    const sourceY = row * frameHeight;

    if (
        sourceX + frameWidth > image.naturalWidth ||
        sourceY + frameHeight > image.naturalHeight
    ) {
        return false;
    }

    ctx.imageSmoothingEnabled = false;

    ctx.drawImage(
        image,
        sourceX,
        sourceY,
        frameWidth,
        frameHeight,
        x,
        y,
        width,
        height
    );

    return true;
}

// ==========================================
// PLAYER DRAWING
// ==========================================

function drawPlayer() {
    const direction =
        playerDirections[player.direction];

    const frame = player.moving
        ? Math.floor(animationTime * 8) % FRAME_COUNT
        : 0;

    ctx.save();

    // Shadow
    ctx.fillStyle = "rgba(0,0,0,0.7)";

    ctx.beginPath();
    ctx.ellipse(
        player.x,
        player.y + 11,
        12,
        5,
        0,
        0,
        Math.PI * 2
    );
    ctx.fill();

    if (playerSpriteReady) {
        drawSprite(
            playerSprite,
            playerFrameWidth,
            playerFrameHeight,
            direction,
            frame,
            player.x - 27,
            player.y - 32,
            54,
            54
        );
    } else {
        // Temporary fallback
        ctx.fillStyle = "#29232e";
        ctx.fillRect(
            player.x - 8,
            player.y - 10,
            16,
            20
        );

        ctx.fillStyle = "#c8a9a3";
        ctx.fillRect(
            player.x - 5,
            player.y - 18,
            10,
            9
        );
    }

    ctx.restore();
}

// ==========================================
// MONSTER DRAWING
// ==========================================

function drawMonster() {
    if (!monsterActive) return;

    const direction =
        monsterDirections[monster.direction];

    const frame = monster.moving
        ? Math.floor(animationTime * 6) % FRAME_COUNT
        : 0;

    const breathing = Math.sin(elapsed * 3) * 2;
    const sway = Math.sin(elapsed * 2.5) * 2;

    ctx.save();

    ctx.translate(sway, breathing);

    // Shadow
    ctx.fillStyle = "rgba(0,0,0,0.75)";

    ctx.beginPath();
    ctx.ellipse(
        monster.x,
        monster.y + 24,
        33,
        12,
        0,
        0,
        Math.PI * 2
    );
    ctx.fill();

    if (monsterSpriteReady) {
        drawSprite(
            monsterSprite,
            monsterFrameWidth,
            monsterFrameHeight,
            direction,
            frame,
            monster.x - 58,
            monster.y - 65,
            116,
            116
        );
    } else {
        ctx.fillStyle = "#100b13";

        ctx.beginPath();
        ctx.ellipse(
            monster.x,
            monster.y,
            17,
            29,
            0,
            0,
            Math.PI * 2
        );
        ctx.fill();

        ctx.fillStyle = "#ff2020";
        ctx.fillRect(monster.x - 7, monster.y - 25, 4, 5);
        ctx.fillRect(monster.x + 3, monster.y - 25, 4, 5);
    }

    ctx.restore();
}

// ==========================================
// PATHFINDING
// ==========================================

function findPath(startX, startY, targetX, targetY) {
    const start = {
        x: Math.floor(startX / TILE),
        y: Math.floor(startY / TILE)
    };

    const target = {
        x: Math.floor(targetX / TILE),
        y: Math.floor(targetY / TILE)
    };

    const queue = [{
        x: start.x,
        y: start.y,
        path: []
    }];

    const visited = new Set();

    while (queue.length > 0) {
        const current = queue.shift();

        const key = `${current.x},${current.y}`;

        if (visited.has(key)) continue;

        visited.add(key);

        if (
            current.x === target.x &&
            current.y === target.y
        ) {
            return current.path;
        }

        const directions = [
            { x: 1, y: 0 },
            { x: -1, y: 0 },
            { x: 0, y: 1 },
            { x: 0, y: -1 }
        ];

        for (const direction of directions) {
            const nx = current.x + direction.x;
            const ny = current.y + direction.y;

            const centerX = nx * TILE + TILE / 2;
            const centerY = ny * TILE + TILE / 2;

            if (isWall(centerX, centerY)) continue;

            const nextKey = `${nx},${ny}`;

            if (!visited.has(nextKey)) {
                queue.push({
                    x: nx,
                    y: ny,
                    path: [
                        ...current.path,
                        { x: nx, y: ny }
                    ]
                });
            }
        }
    }

    return [];
}

// ==========================================
// MONSTER MOVEMENT
// ==========================================

function moveMonster(dt) {
    if (!monsterActive || gameOver || won) return;

    monsterPathTimer -= dt;

    if (monsterPathTimer <= 0) {
        monster.path = findPath(
            monster.x,
            monster.y,
            player.x,
            player.y
        );

        monsterPathTimer = 0.35;
    }

    monster.moving = false;

    if (monster.path.length > 0) {
        const next = monster.path[0];

        const targetX = next.x * TILE + TILE / 2;
        const targetY = next.y * TILE + TILE / 2;

        const dx = targetX - monster.x;
        const dy = targetY - monster.y;

        const distance = Math.hypot(dx, dy);

        if (distance < 3) {
            monster.x = targetX;
            monster.y = targetY;
            monster.path.shift();
        } else {
            monster.moving = true;

            if (Math.abs(dx) > Math.abs(dy)) {
                monster.direction =
                    dx > 0 ? "right" : "left";
            } else {
                monster.direction =
                    dy > 0 ? "down" : "up";
            }

            const amount = monster.speed * dt;

            monster.x +=
                (dx / distance) * Math.min(amount, distance);

            monster.y +=
                (dy / distance) * Math.min(amount, distance);
        }
    }

    const distanceToPlayer = Math.hypot(
        monster.x - player.x,
        monster.y - player.y
    );

    if (distanceToPlayer < 27) {
        gameOver = true;
        showEndScreen(false);
    }
}

// ==========================================
// FOG
// ==========================================

function drawFog() {
    ctx.save();

    for (let i = 0; i < 5; i++) {
        const x =
            ((fogTime * (8 + i * 3) + i * 180) % 1000) - 100;

        const y =
            70 + i * 95 + Math.sin(fogTime + i) * 12;

        const gradient = ctx.createRadialGradient(
            x, y, 0,
            x, y, 95
        );

        gradient.addColorStop(
            0,
            "rgba(120,105,115,0.045)"
        );

        gradient.addColorStop(
            1,
            "rgba(120,105,115,0)"
        );

        ctx.fillStyle = gradient;
        ctx.fillRect(x - 100, y - 100, 200, 200);
    }

    ctx.restore();
}

// ==========================================
// LIGHTING
// ==========================================

function drawLighting() {
    const lightRadius = monsterActive ? 105 : 135;

    darknessCtx.clearRect(0, 0, WIDTH, HEIGHT);

    darknessCtx.fillStyle = "rgba(4,3,8,0.91)";
    darknessCtx.fillRect(0, 0, WIDTH, HEIGHT);

    darknessCtx.globalCompositeOperation =
        "destination-out";

    const gradient = darknessCtx.createRadialGradient(
        player.x,
        player.y,
        12,
        player.x,
        player.y,
        lightRadius
    );

    gradient.addColorStop(0, "rgba(0,0,0,1)");
    gradient.addColorStop(0.55, "rgba(0,0,0,0.88)");
    gradient.addColorStop(0.82, "rgba(0,0,0,0.4)");
    gradient.addColorStop(1, "rgba(0,0,0,0)");

    darknessCtx.fillStyle = gradient;

    darknessCtx.beginPath();
    darknessCtx.arc(
        player.x,
        player.y,
        lightRadius,
        0,
        Math.PI * 2
    );

    darknessCtx.fill();

    darknessCtx.globalCompositeOperation =
        "source-over";

    ctx.drawImage(darknessCanvas, 0, 0);

    if (monsterActive) {
        const glow = ctx.createRadialGradient(
            monster.x,
            monster.y - 23,
            1,
            monster.x,
            monster.y - 23,
            35
        );

        glow.addColorStop(
            0,
            "rgba(160,0,10,0.18)"
        );

        glow.addColorStop(
            1,
            "rgba(160,0,10,0)"
        );

        ctx.fillStyle = glow;

        ctx.fillRect(
            monster.x - 40,
            monster.y - 60,
            80,
            80
        );
    }
}

// ==========================================
// EXIT CHECK
// ==========================================

function checkExit() {
    const exitX = 18 * TILE + 20;
    const exitY = 9 * TILE + 20;

    const distance = Math.hypot(
        player.x - exitX,
        player.y - exitY
    );

    if (distance < 22 && collected === 3) {
        won = true;
        showEndScreen(true);
    }
}

// ==========================================
// END SCREEN
// ==========================================

function showEndScreen(success) {
    started = false;

    if (menu) {
        menu.classList.remove("hidden");
    }

    if (success) {
        if (menuTitle) {
            menuTitle.textContent = "YOU ESCAPED";
        }

        if (menuText) {
            menuText.textContent =
                "You found the three pages. But the whispers have not stopped...";
        }

        if (startButton) {
            startButton.textContent = "PLAY AGAIN";
        }
    } else {
        if (menuTitle) {
            menuTitle.innerHTML = "YOU WERE<br>CAUGHT";
        }

        if (menuText) {
            menuText.textContent =
                "The creature found you in the darkness. The house is still waiting.";
        }

        if (startButton) {
            startButton.textContent = "TRY AGAIN";
        }
    }

    updateHUD();
}

// ==========================================
// DRAW GAME
// ==========================================

function drawGame() {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    drawMap();
    drawExit();
    drawPages();
    drawFog();

    // Monster is behind darkness.
    drawMonster();

    drawLighting();

    // Player is visible in the flashlight.
    drawPlayer();

    // Vignette
    const vignette = ctx.createRadialGradient(
        WIDTH / 2,
        HEIGHT / 2,
        100,
        WIDTH / 2,
        HEIGHT / 2,
        520
    );

    vignette.addColorStop(
        0,
        "rgba(0,0,0,0)"
    );

    vignette.addColorStop(
        1,
        "rgba(0,0,0,0.55)"
    );

    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
}

// ==========================================
// MAIN LOOP
// ==========================================

function gameLoop(timestamp) {
    if (!started) return;

    let dt = (timestamp - lastTime) / 1000;

    lastTime = timestamp;

    dt = Math.min(dt, 0.04);

    elapsed += dt;
    animationTime += dt;
    fogTime += dt;

    movePlayer(dt);
    collectPages();
    moveMonster(dt);
    checkExit();

    drawGame();

    if (started) {
        requestAnimationFrame(gameLoop);
    }
}

// ==========================================
// KEYBOARD
// ==========================================

document.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();

    if (
        key.startsWith("arrow") ||
        key === " "
    ) {
        event.preventDefault();
    }

    keys[key] = true;
});

document.addEventListener("keyup", event => {
    keys[event.key.toLowerCase()] = false;
});

window.addEventListener("blur", () => {
    keys = {};
});

// ==========================================
// START / RESTART
// ==========================================

if (startButton) {
    startButton.addEventListener("click", () => {
        resetGame();

        if (menu) {
            menu.classList.add("hidden");
        }

        started = true;
        lastTime = performance.now();

        requestAnimationFrame(gameLoop);
    });
}

// ==========================================
// INITIALIZE
// ==========================================

resetGame();
drawGame();
