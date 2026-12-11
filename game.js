
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const TILE = 40;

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
"####################"
];

let player = {
    x: 60,
    y: 60,
    speed: 3,
    radius: 10
};

let keys = {};
let collected = 0;
let started = false;

let pages = [
    {x: 5, y: 3, found: false},
    {x: 14, y: 5, found: false},
    {x: 2, y: 9, found: false}
];

document.addEventListener("keydown", e => {
    keys[e.key.toLowerCase()] = true;
});

document.addEventListener("keyup", e => {
    keys[e.key.toLowerCase()] = false;
});

function isWall(x, y) {
    let col = Math.floor(x / TILE);
    let row = Math.floor(y / TILE);

    return !map[row] || map[row][col] === "#";
}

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

    let nx = player.x + dx * player.speed;
    let ny = player.y + dy * player.speed;

    if (!isWall(nx, player.y)) player.x = nx;
    if (!isWall(player.x, ny)) player.y = ny;
}

function collectPages() {
    pages.forEach(page => {
        if (page.found) return;

        let px = (page.x + 0.5) * TILE;
        let py = (page.y + 0.5) * TILE;

        let distance = Math.hypot(
            player.x - px,
            player.y - py
        );

        if (distance < 20) {
            page.found = true;
            collected++;

            document.getElementById("pages").textContent =
                `Pages: ${collected} / 3`;
        }
    });
}

function drawMap() {
    for (let y = 0; y < map.length; y++) {
        for (let x = 0; x < map[y].length; x++) {

            if (map[y][x] === "#") {
                ctx.fillStyle = "#34372f";
            } else {
                ctx.fillStyle = "#191c17";
            }

            ctx.fillRect(
                x * TILE,
                y * TILE,
                TILE,
                TILE
            );
        }
    }
}

function drawPages() {
    pages.forEach(page => {
        if (page.found) return;

        ctx.fillStyle = "#ded0ae";

        ctx.fillRect(
            page.x * TILE + 15,
            page.y * TILE + 12,
            12,
            17
        );
    });
}

function drawPlayer() {
    ctx.fillStyle = "#d6c7a7";

    ctx.beginPath();
    ctx.arc(
        player.x,
        player.y,
        player.radius,
        0,
        Math.PI * 2
    );

    ctx.fill();
}

function drawLighting() {
    ctx.save();

    ctx.fillStyle = "rgba(0,0,0,0.94)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const light = ctx.createRadialGradient(
        player.x, player.y, 25,
        player.x, player.y, 160
    );

    light.addColorStop(0, "rgba(0,0,0,0)");
    light.addColorStop(1, "rgba(0,0,0,1)");

    ctx.globalCompositeOperation = "destination-out";

    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.arc(player.x, player.y, 160, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

function gameLoop() {
    if (!started) return;

    movePlayer();
    collectPages();

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawMap();
    drawPages();
    drawPlayer();
    drawLighting();

    requestAnimationFrame(gameLoop);
}

document.getElementById("startButton").onclick = () => {
    document.getElementById("menu").style.display = "none";

    started = true;
    gameLoop();
};
