
// ==========================================
// THE WHISPERING HALL
// Complete 2D Horror Game
// ==========================================

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const TILE = 40;
const WIDTH = 800;
const HEIGHT = 520;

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

const pages = [
  { x: 3, y: 3, found: false },
  { x: 14, y: 5, found: false },
  { x: 2, y: 9, found: false }
];

let player;
let monster;
let keys = {};

let collected = 0;
let started = false;
let gameOver = false;
let won = false;
let monsterActive = false;

let lastTime = 0;
let elapsed = 0;
let fogTime = 0;
let monsterPathTimer = 0;

const menu = document.getElementById("menu");
const menuTitle = document.getElementById("menuTitle");
const menuText = document.getElementById("menuText");
const startButton = document.getElementById("startButton");
const pageCounter = document.getElementById("pages");
const statusText = document.getElementById("status");

// Offscreen darkness layer
const darknessCanvas = document.createElement("canvas");
darknessCanvas.width = WIDTH;
darknessCanvas.height = HEIGHT;
const darknessCtx = darknessCanvas.getContext("2d");

// ==========================================
// RANDOM DETAIL GENERATOR
// ==========================================

function seeded(x, y, salt = 0) {
  const value = Math.sin(x * 127.1 + y * 311.7 + salt * 74.7) * 43758.5453;
  return value - Math.floor(value);
}

// ==========================================
// RESET GAME
// ==========================================

function resetGame() {
  player = {
    x: 60,
    y: 60,
    radius: 10,
    speed: 145
  };

  monster = {
    x: 17 * TILE + 20,
    y: 11 * TILE + 20,
    speed: 47,
    path: []
  };

  pages.forEach(page => page.found = false);

  collected = 0;
  monsterActive = false;
  gameOver = false;
  won = false;

  elapsed = 0;
  fogTime = 0;
  monsterPathTimer = 0;

  keys = {};

  updateHUD();
}

// ==========================================
// HUD
// ==========================================

function updateHUD() {
  pageCounter.innerHTML = `PAGES <span>${collected} / 3</span>`;

  if (won) {
    statusText.textContent = "YOU ESCAPED";
  } else if (gameOver) {
    statusText.textContent = "YOU WERE FOUND";
  } else if (monsterActive) {
    statusText.textContent = "SOMETHING IS FOLLOWING YOU";
  } else {
    statusText.textContent = "FIND THE LOST PAGES";
  }
}

// ==========================================
// MAP COLLISION
// ==========================================

function isWall(x, y) {
  const col = Math.floor(x / TILE);
  const row = Math.floor(y / TILE);

  if (!map[row] || map[row][col] === undefined) {
    return true;
  }

  return map[row][col] === "#";
}

function canMove(x, y, radius = player.radius) {
  const r = radius - 2;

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

  if (dx !== 0 && dy !== 0) {
    dx *= 0.7071;
    dy *= 0.7071;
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
// FLOOR DRAWING
// ==========================================

function drawFloor(x, y) {
  const px = x * TILE;
  const py = y * TILE;

  const variation = seeded(x, y);

  const shades = ["#211d20", "#252024", "#201b1e", "#292326"];

  ctx.fillStyle = shades[Math.floor(variation * shades.length)];
  ctx.fillRect(px, py, TILE, TILE);

  // Stone floor lines
  ctx.strokeStyle = "rgba(0,0,0,0.25)";
  ctx.lineWidth = 1;
  ctx.strokeRect(px + 1, py + 1, TILE - 2, TILE - 2);

  // Scratches
  if (variation > 0.48) {
    ctx.strokeStyle = "rgba(130,110,100,0.12)";
    ctx.beginPath();
    ctx.moveTo(px + 7, py + 12);
    ctx.lineTo(px + 17, py + 18);
    ctx.lineTo(px + 11, py + 27);
    ctx.stroke();
  }

  // Small floor marks
  if (variation > 0.78) {
    ctx.fillStyle = "rgba(110,85,75,0.16)";
    ctx.fillRect(px + 26, py + 8, 5, 2);
    ctx.fillRect(px + 10, py + 33, 7, 2);
  }
}

// ==========================================
// WALL DRAWING
// ==========================================

function drawWall(x, y) {
  const px = x * TILE;
  const py = y * TILE;

  const variation = seeded(x, y, 4);

  const shades = ["#343036", "#3b3439", "#302c32", "#40383c"];

  ctx.fillStyle = shades[Math.floor(variation * shades.length)];
  ctx.fillRect(px, py, TILE, TILE);

  // Stone blocks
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

  // Top highlight
  ctx.fillStyle = "rgba(160,145,140,0.09)";
  ctx.fillRect(px + 2, py + 2, TILE - 4, 3);

  // Cracks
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

  // Dark edges
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  ctx.fillRect(px, py + TILE - 4, TILE, 4);
  ctx.fillRect(px + TILE - 3, py, 3, TILE);
}

// ==========================================
// DRAW COMPLETE MAP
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
// PAGE DRAWING
// ==========================================

function drawPages() {
  pages.forEach((page, index) => {
    if (page.found) return;

    const x = page.x * TILE + 20;
    const y = page.y * TILE + 20;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.1);

    // Page shadow
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(-8, -11, 19, 25);

    // Paper
    ctx.fillStyle = "#c8b995";
    ctx.fillRect(-9, -13, 18, 26);

    ctx.fillStyle = "#e2d4ae";
    ctx.fillRect(-7, -11, 14, 22);

    // Writing
    ctx.fillStyle = "#665447";

    for (let i = 0; i < 4; i++) {
      ctx.fillRect(-5, -7 + i * 5, 10 - (i % 2) * 3, 1);
    }

    // Page corner
    ctx.fillStyle = "#a18d6d";
    ctx.beginPath();
    ctx.moveTo(3, -11);
    ctx.lineTo(7, -11);
    ctx.lineTo(7, -7);
    ctx.closePath();
    ctx.fill();

    // Soft glow
    ctx.shadowColor = "#d6b77b";
    ctx.shadowBlur = 10;
    ctx.strokeStyle = "rgba(255,220,150,0.5)";
    ctx.strokeRect(-9, -13, 18, 26);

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
// PLAYER DRAWING
// ==========================================

function drawPlayer() {
  ctx.save();
  ctx.translate(player.x, player.y);

  // Shadow
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  ctx.beginPath();
  ctx.ellipse(0, 9, 11, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Body
  ctx.fillStyle = "#33313b";
  ctx.beginPath();
  ctx.ellipse(0, 4, 8, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Head
  ctx.fillStyle = "#c0a99a";
  ctx.beginPath();
  ctx.arc(0, -7, 7, 0, Math.PI * 2);
  ctx.fill();

  // Hair
  ctx.fillStyle = "#171419";
  ctx.beginPath();
  ctx.arc(0, -10, 7, Math.PI, Math.PI * 2);
  ctx.fill();

  // Small face detail
  ctx.fillStyle = "#302127";
  ctx.fillRect(-3, -7, 2, 2);
  ctx.fillRect(2, -7, 2, 2);

  ctx.restore();
}

// ==========================================
// MONSTER DRAWING
// ==========================================

function drawMonster() {
  if (!monsterActive) return;

  const x = monster.x;
  const y = monster.y;

  const breathing = Math.sin(elapsed * 3) * 1.5;
  const sway = Math.sin(elapsed * 2.5) * 2;

  ctx.save();
  ctx.translate(x + sway, y);

  // Long shadow
  ctx.fillStyle = "rgba(0,0,0,0.7)";
  ctx.beginPath();
  ctx.ellipse(0, 18, 23, 30, 0, 0, Math.PI * 2);
  ctx.fill();

  // Long arms
  ctx.strokeStyle = "#09080c";
  ctx.lineWidth = 8;
  ctx.lineCap = "round";

  ctx.beginPath();
  ctx.moveTo(-11, 2);
  ctx.lineTo(-20, 20);
  ctx.lineTo(-28, 36);

  ctx.moveTo(11, 2);
  ctx.lineTo(20, 20);
  ctx.lineTo(28, 36);
  ctx.stroke();

  // Fingers
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-28, 36);
  ctx.lineTo(-34, 43);
  ctx.moveTo(-28, 36);
  ctx.lineTo(-24, 45);

  ctx.moveTo(28, 36);
  ctx.lineTo(34, 43);
  ctx.moveTo(28, 36);
  ctx.lineTo(24, 45);
  ctx.stroke();

  // Body
  ctx.fillStyle = "#0d0b11";
  ctx.beginPath();
  ctx.ellipse(0, 12, 15, 25 + breathing, 0, 0, Math.PI * 2);
  ctx.fill();

  // Neck
  ctx.fillStyle = "#151019";
  ctx.fillRect(-7, -15, 14, 15);

  // Head
  ctx.fillStyle = "#17121a";
  ctx.beginPath();
  ctx.ellipse(0, -23, 16, 19, 0, 0, Math.PI * 2);
  ctx.fill();

  // Horns
  ctx.fillStyle = "#070609";

  ctx.beginPath();
  ctx.moveTo(-10, -34);
  ctx.lineTo(-20, -51);
  ctx.lineTo(-5, -39);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(10, -34);
  ctx.lineTo(20, -51);
  ctx.lineTo(5, -39);
  ctx.fill();

  // Eyes glow
  ctx.save();
  ctx.shadowColor = "#ff0000";
  ctx.shadowBlur = 18;
  ctx.fillStyle = "#ff2020";

  ctx.beginPath();
  ctx.ellipse(-6, -25, 3, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(6, -25, 3, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Mouth
  ctx.fillStyle = "#030204";
  ctx.beginPath();
  ctx.moveTo(-8, -14);
  ctx.lineTo(8, -14);
  ctx.lineTo(0, -4);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

// ==========================================
// MONSTER PATHFINDING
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
      const amount = monster.speed * dt;

      monster.x += (dx / distance) * Math.min(amount, distance);
      monster.y += (dy / distance) * Math.min(amount, distance);
    }
  }

  const distanceToPlayer = Math.hypot(
    monster.x - player.x,
    monster.y - player.y
  );

  if (distanceToPlayer < 21) {
    gameOver = true;
    showEndScreen(false);
  }
}

// ==========================================
// ATMOSPHERIC FOG
// ==========================================

function drawFog() {
  ctx.save();

  for (let i = 0; i < 5; i++) {
    const x = ((fogTime * (8 + i * 3) + i * 180) % 1000) - 100;
    const y = 70 + i * 95 + Math.sin(fogTime + i) * 12;

    const gradient = ctx.createRadialGradient(
      x, y, 0,
      x, y, 95
    );

    gradient.addColorStop(0, "rgba(120,105,115,0.045)");
    gradient.addColorStop(1, "rgba(120,105,115,0)");

    ctx.fillStyle = gradient;
    ctx.fillRect(x - 100, y - 100, 200, 200);
  }

  ctx.restore();
}

// ==========================================
// DARKNESS AND PLAYER LIGHT
// ==========================================

function drawLighting() {
  const lightRadius = monsterActive ? 105 : 135;

  darknessCtx.clearRect(0, 0, WIDTH, HEIGHT);

  darknessCtx.fillStyle = "rgba(4,3,8,0.91)";
  darknessCtx.fillRect(0, 0, WIDTH, HEIGHT);

  darknessCtx.globalCompositeOperation = "destination-out";

  const gradient = darknessCtx.createRadialGradient(
    player.x, player.y, 12,
    player.x, player.y, lightRadius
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

  darknessCtx.globalCompositeOperation = "source-over";

  ctx.drawImage(darknessCanvas, 0, 0);

  // Red glow around the monster
  if (monsterActive) {
    const glow = ctx.createRadialGradient(
      monster.x, monster.y - 23, 1,
      monster.x, monster.y - 23, 35
    );

    glow.addColorStop(0, "rgba(160,0,10,0.13)");
    glow.addColorStop(1, "rgba(160,0,10,0)");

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

  menu.classList.remove("hidden");

  if (success) {
    menuTitle.innerHTML = "YOU ESCAPED";
    menuText.textContent =
      "You found the three pages. But the whispers have not stopped...";
    startButton.textContent = "PLAY AGAIN";
  } else {
    menuTitle.innerHTML = "YOU WERE<br>CAUGHT";
    menuText.textContent =
      "The creature found you in the darkness. The house is still waiting.";
    startButton.textContent = "TRY AGAIN";
  }

  updateHUD();
}

// ==========================================
// RENDER GAME
// ==========================================

function drawGame() {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);

  drawMap();
  drawExit();
  drawPages();

  drawFog();
  drawLighting();

  drawMonster();
  drawPlayer();

  // Vignette
  const vignette = ctx.createRadialGradient(
    WIDTH / 2, HEIGHT / 2, 100,
    WIDTH / 2, HEIGHT / 2, 520
  );

  vignette.addColorStop(0, "rgba(0,0,0,0)");
  vignette.addColorStop(1, "rgba(0,0,0,0.55)");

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
// START AND RESTART
// ==========================================

startButton.addEventListener("click", () => {
  resetGame();

  menu.classList.add("hidden");

  started = true;
  lastTime = performance.now();

  requestAnimationFrame(gameLoop);
});

// Initial screen
resetGame();
drawGame();
