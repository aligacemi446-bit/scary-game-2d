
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
  "#.####......#......#",
  "#..................#",
  "####################"
];

let player;
let monster;
let keys = {};

let pages = [
  { x: 3, y: 3, found: false },
  { x: 14, y: 5, found: false },
  { x: 2, y: 9, found: false }
];

let collected = 0;
let started = false;
let gameOver = false;
let won = false;
let monsterActive = false;

const darknessCanvas = document.createElement("canvas");
darknessCanvas.width = canvas.width;
darknessCanvas.height = canvas.height;
const darknessCtx = darknessCanvas.getContext("2d");

function resetGame() {
  player = {
    x: 60,
    y: 60,
    radius: 11,
    speed: 3
  };

  monster = {
    x: 17 * TILE + TILE / 2,
    y: 11 * TILE + TILE / 2,
    speed: 1.25,
    path: [],
    lastPathUpdate: 0
  };

  pages.forEach(page => page.found = false);

  collected = 0;
  monsterActive = false;
  gameOver = false;
  won = false;

  updatePageCounter();
}

function updatePageCounter() {
  const counter = document.getElementById("pages");
  if (counter) {
    counter.textContent = `Pages: ${collected}/3`;
  }
}

function isWall(x, y) {
  const col = Math.floor(x / TILE);
  const row = Math.floor(y / TILE);

  if (!map[row] || map[row][col] === undefined) return true;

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

function movePlayer() {
  if (keys["ArrowUp"] || keys["w"]) {
    if (canMove(player.x, player.y - player.speed)) {
      player.y -= player.speed;
    }
  }

  if (keys["ArrowDown"] || keys["s"]) {
    if (canMove(player.x, player.y + player.speed)) {
      player.y += player.speed;
    }
  }

  if (keys["ArrowLeft"] || keys["a"]) {
    if (canMove(player.x - player.speed, player.y)) {
      player.x -= player.speed;
    }
  }

  if (keys["ArrowRight"] || keys["d"]) {
    if (canMove(player.x + player.speed, player.y)) {
      player.x += player.speed;
    }
  }
}

function drawMap() {
  for (let y = 0; y < map.length; y++) {
    for (let x = 0; x < map[y].length; x++) {
      if (map[y][x] === "#") {
        ctx.fillStyle = "#29252c";
        ctx.fillRect(x * TILE, y * TILE, TILE, TILE);

        ctx.strokeStyle = "#39323d";
        ctx.strokeRect(x * TILE, y * TILE, TILE, TILE);
      } else {
        ctx.fillStyle = "#111014";
        ctx.fillRect(x * TILE, y * TILE, TILE, TILE);
      }
    }
  }
}

function drawPages() {
  pages.forEach(page => {
    if (page.found) return;

    const x = page.x * TILE + TILE / 2;
    const y = page.y * TILE + TILE / 2;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.12);

    ctx.fillStyle = "#d8d0ad";
    ctx.fillRect(-7, -10, 14, 20);

    ctx.fillStyle = "#756d59";
    ctx.fillRect(-4, -5, 8, 2);
    ctx.fillRect(-4, 0, 8, 2);
    ctx.fillRect(-4, 5, 5, 2);

    ctx.restore();
  });
}

function collectPages() {
  pages.forEach(page => {
    if (page.found) return;

    const x = page.x * TILE + TILE / 2;
    const y = page.y * TILE + TILE / 2;

    const distance = Math.hypot(player.x - x, player.y - y);

    if (distance < 20) {
      page.found = true;
      collected++;
      updatePageCounter();

      if (collected === 1) {
        monsterActive = true;
      }
    }
  });
}

function drawExit() {
  const x = 18 * TILE;
  const y = 9 * TILE;

  ctx.fillStyle = collected === 3 ? "#287a48" : "#641f25";
  ctx.fillRect(x + 5, y + 4, 30, 32);

  ctx.fillStyle = "#e7c36a";
  ctx.beginPath();
  ctx.arc(x + 28, y + 20, 2, 0, Math.PI * 2);
  ctx.fill();
}

function drawPlayer() {
  ctx.fillStyle = "#d6d6d6";
  ctx.beginPath();
  ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(player.x - 3, player.y - 3, 3, 0, Math.PI * 2);
  ctx.fill();
}

// رسم المخلوق
function drawMonster() {
  if (!monsterActive) return;

  const x = monster.x;
  const y = monster.y;

  ctx.save();
  ctx.translate(x, y);

  // الظل
  ctx.fillStyle = "rgba(0,0,0,0.65)";
  ctx.beginPath();
  ctx.ellipse(0, 12, 19, 25, 0, 0, Math.PI * 2);
  ctx.fill();

  // الأطراف الطويلة
  ctx.strokeStyle = "#09080c";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";

  ctx.beginPath();
  ctx.moveTo(-10, 10);
  ctx.lineTo(-24, 28);
  ctx.lineTo(-30, 35);
  ctx.moveTo(10, 10);
  ctx.lineTo(24, 28);
  ctx.lineTo(30, 35);
  ctx.stroke();

  // الجسم
  ctx.fillStyle = "#100d16";
  ctx.beginPath();
  ctx.ellipse(0, 12, 15, 23, 0, 0, Math.PI * 2);
  ctx.fill();

  // الرأس
  ctx.fillStyle = "#17111b";
  ctx.beginPath();
  ctx.ellipse(0, -12, 17, 19, 0, 0, Math.PI * 2);
  ctx.fill();

  // القرون
  ctx.fillStyle = "#08070a";

  ctx.beginPath();
  ctx.moveTo(-12, -23);
  ctx.lineTo(-20, -39);
  ctx.lineTo(-5, -28);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(12, -23);
  ctx.lineTo(20, -39);
  ctx.lineTo(5, -28);
  ctx.fill();

  // العينان
  ctx.shadowColor = "#ff0000";
  ctx.shadowBlur = 14;
  ctx.fillStyle = "#ff1717";

  ctx.beginPath();
  ctx.ellipse(-7, -13, 3, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(7, -13, 3, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowBlur = 0;

  // الفم
  ctx.fillStyle = "#050407";
  ctx.beginPath();
  ctx.moveTo(-8, -3);
  ctx.lineTo(8, -3);
  ctx.lineTo(0, 8);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function findPath(startX, startY, targetX, targetY) {
  const start = {
    x: Math.floor(startX / TILE),
    y: Math.floor(startY / TILE)
  };

  const target = {
    x: Math.floor(targetX / TILE),
    y: Math.floor(targetY / TILE)
  };

  const queue = [{ ...start, path: [] }];
  const visited = new Set();

  while (queue.length > 0) {
    const current = queue.shift();
    const key = `${current.x},${current.y}`;

    if (visited.has(key)) continue;
    visited.add(key);

    if (current.x === target.x && current.y === target.y) {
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

      if (isWall(nx * TILE + TILE / 2, ny * TILE + TILE / 2)) {
        continue;
      }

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

function moveMonster() {
  if (!monsterActive || gameOver || won) return;

  const now = performance.now();

  if (now - monster.lastPathUpdate > 300) {
    monster.path = findPath(
      monster.x,
      monster.y,
      player.x,
      player.y
    );

    monster.lastPathUpdate = now;
  }

  if (monster.path.length === 0) return;

  const next = monster.path[0];

  const targetX = next.x * TILE + TILE / 2;
  const targetY = next.y * TILE + TILE / 2;

  const dx = targetX - monster.x;
  const dy = targetY - monster.y;
  const distance = Math.hypot(dx, dy);

  if (distance < monster.speed) {
    monster.x = targetX;
    monster.y = targetY;
    monster.path.shift();
  } else {
    monster.x += (dx / distance) * monster.speed;
    monster.y += (dy / distance) * monster.speed;
  }

  // إذا اقترب الوحش من اللاعب
  const playerDistance = Math.hypot(
    monster.x - player.x,
    monster.y - player.y
  );

  if (playerDistance < 23) {
    gameOver = true;
    showEndMessage("YOU WERE CAUGHT");
  }
}

function drawLighting() {
  darknessCtx.clearRect(
    0, 0, darknessCanvas.width, darknessCanvas.height
  );

  darknessCtx.fillStyle = "rgba(0,0,0,0.94)";
  darknessCtx.fillRect(
    0, 0, darknessCanvas.width, darknessCanvas.height
  );

  darknessCtx.globalCompositeOperation = "destination-out";

  const gradient = darknessCtx.createRadialGradient(
    player.x, player.y, 15,
    player.x, player.y, 125
  );

  gradient.addColorStop(0, "rgba(0,0,0,1)");
  gradient.addColorStop(0.7, "rgba(0,0,0,0.65)");
  gradient.addColorStop(1, "rgba(0,0,0,0)");

  darknessCtx.fillStyle = gradient;
  darknessCtx.beginPath();
  darknessCtx.arc(player.x, player.y, 125, 0, Math.PI * 2);
  darknessCtx.fill();

  darknessCtx.globalCompositeOperation = "source-over";

  ctx.drawImage(darknessCanvas, 0, 0);
}

function checkExit() {
  const exitX = 18 * TILE + TILE / 2;
  const exitY = 9 * TILE + TILE / 2;

  const distance = Math.hypot(
    player.x - exitX,
    player.y - exitY
  );

  if (distance < 25 && collected === 3) {
    won = true;
    showEndMessage("YOU ESCAPED!");
  }
}

function showEndMessage(message) {
  const menu = document.getElementById("menu");
  const title = document.getElementById("menuTitle");
  const text = document.getElementById("menuText");
  const button = document.getElementById("startButton");

  if (menu) menu.style.display = "flex";
  if (title) title.textContent = message;
  if (text) text.textContent = won
    ? "You found all the pages and escaped."
    : "Something found you in the darkness.";

  if (button) button.textContent = "PLAY AGAIN";
}

function gameLoop() {
  if (!started || gameOver || won) return;

  movePlayer();
  collectPages();
  moveMonster();
  checkExit();

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawMap();
  drawPages();
  drawExit();
  drawMonster();
  drawPlayer();
  drawLighting();

  requestAnimationFrame(gameLoop);
}

document.addEventListener("keydown", event => {
  keys[event.key] = true;
});

document.addEventListener("keyup", event => {
  keys[event.key] = false;
});

const startButton = document.getElementById("startButton");

if (startButton) {
  startButton.addEventListener("click", () => {
    resetGame();

    const menu = document.getElementById("menu");
    if (menu) menu.style.display = "none";

    started = true;
    gameLoop();
  });
}

resetGame();
drawMap();
