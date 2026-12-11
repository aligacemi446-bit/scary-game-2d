
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const TILE = 40;

// Separate canvas for darkness
const darknessCanvas = document.createElement("canvas");
darknessCanvas.width = canvas.width;
darknessCanvas.height = canvas.height;

const darknessCtx = darknessCanvas.getContext("2d");

// MAP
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

// PLAYER
let player = {
    x: 60,
    y: 60,
    radius: 11,
    speed: 3
};

// INPUT
let keys = {};

// PAGES
let pages = [
    { x: 5, y: 3, found: false },
    { x: 14, y: 5, found: false },
    { x: 2, y: 9, found: false }
];

let collected = 0;
let started = false;
let gameOver = false;

// INPUT EVENTS
document.addEventListener("keydown", function(e) {

    const key = e.key.toLowerCase();

    if (
        ["arrowup", "arrowdown", "arrowleft", "arrowright", " "]
        .includes(key)
    ) {
        e.preventDefault();
    }

    keys[key] = true;

});

document.addEventListener("keyup", function(e) {

    keys[e.key.toLowerCase()] = false;

});

// WALL COLLISION
function isWall(x, y) {

    const col = Math.floor(x / TILE);
    const row = Math.floor(y / TILE);

    if (!map[row] || map[row][col] === undefined) {
        return true;
    }

    return map[row][col] === "#";

}

function canMove(x, y) {

    const r = player.radius;

    return (
        !isWall(x - r, y - r) &&
        !isWall(x + r, y - r) &&
        !isWall(x - r, y + r) &&
        !isWall(x + r, y + r)
    );

}

// PLAYER MOVEMENT
function movePlayer() {

    let dx = 0;
    let dy = 0;

    if (keys["w"] || keys["arrowup"]) dy--;
    if (keys["s"] || keys["arrowdown"]) dy++;

    if (keys["a"] || keys["arrowleft"]) dx--;
    if (keys["d"] || keys["arrowright"]) dx++;

    if (dx !== 0 && dy !== 0) {
        dx *= 0.707;
        dy *= 0.707;
    }

    const nx = player.x + dx * player.speed;
    const ny = player.y + dy * player.speed;

    if (canMove(nx, player.y)) {
        player.x = nx;
    }

    if (canMove(player.x, ny)) {
        player.y = ny;
    }

}

// DRAW MAP
function drawMap() {

    for (let y = 0; y < map.length; y++) {

        for (let x = 0; x < map[y].length; x++) {

            const px = x * TILE;
            const py = y * TILE;

            if (map[y][x] === "#") {

                ctx.fillStyle = "#34372f";
                ctx.fillRect(px, py, TILE, TILE);

                ctx.fillStyle = "#41443b";
                ctx.fillRect(px + 2, py + 2, TILE - 4, 3);

            } else {

                ctx.fillStyle =
                    (x + y) % 2 === 0 ? "#20231d" : "#1a1d18";

                ctx.fillRect(px, py, TILE, TILE);

            }

        }

    }

}

// DRAW PAGES
function drawPages() {

    pages.forEach(page => {

        if (page.found) return;

        const x = page.x * TILE + 20;
        const y = page.y * TILE + 20;

        ctx.save();

        ctx.translate(x, y);
        ctx.rotate(-0.12);

        ctx.fillStyle = "#ded0ae";
        ctx.fillRect(-7, -10, 14, 20);

        ctx.fillStyle = "#77705e";
        ctx.fillRect(-4, -5, 8, 1);
        ctx.fillRect(-4, 0, 7, 1);
        ctx.fillRect(-4, 5, 6, 1);

        ctx.restore();

    });

}

// COLLECT PAGES
function collectPages() {

    pages.forEach(page => {

        if (page.found) return;

        const px = (page.x + 0.5) * TILE;
        const py = (page.y + 0.5) * TILE;

        const distance = Math.hypot(
            player.x - px,
            player.y - py
        );

        if (distance < 20) {

            page.found = true;
            collected++;

            document.getElementById("pages").textContent =
                `Pages: ${collected} / 3`;

            if (collected === 3) {
                document.getElementById("menuText").textContent =
                    "The exit is now unlocked...";
            }

        }

    });

}

// DRAW EXIT
function drawExit() {

    const x = 18 * TILE;
    const y = 9 * TILE;

    ctx.fillStyle = collected === 3 ? "#9b5146" : "#292b26";

    ctx.fillRect(x + 8, y + 5, 24, 30);

    ctx.fillStyle = "#d2b58a";
    ctx.fillRect(x + 27, y + 18, 3, 3);

}

// LIGHTING
function drawLighting() {

    // Darkness on a separate canvas
    darknessCtx.clearRect(
        0, 0,
        darknessCanvas.width,
        darknessCanvas.height
    );

    darknessCtx.fillStyle = "rgba(0,0,0,0.94)";

    darknessCtx.fillRect(
        0, 0,
        darknessCanvas.width,
        darknessCanvas.height
    );

    // Remove darkness around player
    const light = darknessCtx.createRadialGradient(
        player.x,
        player.y,
        15,
        player.x,
        player.y,
        155
    );

    light.addColorStop(0, "rgba(0,0,0,1)");
    light.addColorStop(0.55, "rgba(0,0,0,0.8)");
    light.addColorStop(1, "rgba(0,0,0,0)");

    darknessCtx.globalCompositeOperation = "destination-out";

    darknessCtx.fillStyle = light;

    darknessCtx.beginPath();

    darknessCtx.arc(
        player.x,
        player.y,
        155,
        0,
        Math.PI * 2
    );

    darknessCtx.fill();

    darknessCtx.globalCompositeOperation = "source-over";

    // Apply darkness to main canvas
    ctx.drawImage(darknessCanvas, 0, 0);

}

// DRAW PLAYER
function drawPlayer() {

    // Body shadow
    ctx.fillStyle = "#77705e";

    ctx.beginPath();
    ctx.arc(
        player.x,
        player.y,
        player.radius + 2,
        0,
        Math.PI * 2
    );

    ctx.fill();

    // Character
    ctx.fillStyle = "#e4d5b5";

    ctx.beginPath();

    ctx.arc(
        player.x,
        player.y,
        player.radius,
        0,
        Math.PI * 2
    );

    ctx.fill();

    // Small dark face detail
    ctx.fillStyle = "#25231f";

    ctx.fillRect(player.x - 4, player.y - 3, 2, 2);
    ctx.fillRect(player.x + 2, player.y - 3, 2, 2);

}

// WIN CONDITION
function checkExit() {

    if (collected !== 3) return;

    const exitX = 18.5 * TILE;
    const exitY = 9.5 * TILE;

    const distance = Math.hypot(
        player.x - exitX,
        player.y - exitY
    );

    if (distance < 22) {

        gameOver = true;

        document.getElementById("menuTitle").textContent =
            "YOU ESCAPED";

        document.getElementById("menuText").textContent =
            "You found all three pages. But something followed you...";

        document.getElementById("startButton").textContent =
            "PLAY AGAIN";

        document.getElementById("menu").style.display = "flex";

    }

}

// GAME LOOP
function gameLoop() {

    if (!started || gameOver) return;

    ctx.clearRect(
        0, 0,
        canvas.width,
        canvas.height
    );

    movePlayer();

    collectPages();

    checkExit();

    if (gameOver) return;

    drawMap();

    drawPages();

    drawExit();

    drawLighting();

    drawPlayer();

    requestAnimationFrame(gameLoop);

}

// START / RESTART
document.getElementById("startButton").addEventListener("click", function() {

    player.x = 60;
    player.y = 60;

    collected = 0;

    pages.forEach(page => {
        page.found = false;
    });

    document.getElementById("pages").textContent = "Pages: 0 / 3";

    document.getElementById("menuTitle").textContent =
        "The Whispering Hall";

    document.getElementById("menuText").textContent =
        "Find the three missing pages. Then escape from the hall.";

    document.getElementById("startButton").textContent =
        "ENTER THE HALL";

    document.getElementById("menu").style.display = "none";

    gameOver = false;
    started = true;

    gameLoop();

});
