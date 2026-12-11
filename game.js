
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const menu = document.getElementById("menu");
const menuTitle = document.getElementById("menuTitle");
const menuText = document.getElementById("menuText");
const startButton = document.getElementById("startButton");
const pagesElement = document.getElementById("pages");
const statusElement = document.getElementById("status");

const TILE = 40;
const COLS = 20;
const ROWS = 13;

canvas.width = COLS * TILE;
canvas.height = ROWS * TILE;

// =====================================================
// MAP
// =====================================================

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

function isWall(x, y) {
  const col = Math.floor(x / TILE);
  const row = Math.floor(y / TILE);

  if (row < 0 || row >= ROWS || col < 0 || col >= COLS) {
    return true;
  }

  return map[row][col] === "#";
}

function tileIsWall(x, y) {
  if (y < 0 || y >= ROWS || x < 0 || x >= COLS) {
    return true;
  }

  return map[y][x] === "#";
}

// =====================================================
// GAME STATE
// =====================================================

let gameStarted = false;
let gameOver = false;
let gameWon = false;

let lastTime = 0;
let animationTime = 0;
let pathTimer = 0;
let monsterPath = [];

const keys = {};

const player = {
  x: 60,
  y: 60,
  radius: 10,
  speed: 145,
  direction: "down",
  moving: false,
  frame: 0,
  frameTimer: 0
};

const monster = {
  x: 17 * TILE + TILE / 2,
  y: 11 * TILE + TILE / 2,
  speed: 47,
  active: false,
  frame: 0
};

const pages = [
  { x: 3, y: 3, found: false },
  { x: 14, y: 5, found: false },
  { x: 2, y: 9, found: false }
];

let pagesFound = 0;

// =====================================================
// PLAYER SPRITE
// =====================================================

const playerSprite = new Image();
playerSprite.src = "player-sprites.png";

let playerSpriteReady = false;

playerSprite.onload = () => {
  playerSpriteReady = true;
};

playerSprite.onerror = () => {
  console.warn("player-sprites.png could not be loaded.");
};

const directionRows = {
  down: 0,
  left: 1,
  right: 2,
  up: 3
};

// =====================================================
// INPUT
// =====================================================

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();

  if (
    key === "arrowup" ||
    key === "arrowdown" ||
    key === "arrowleft" ||
    key === "arrowright" ||
    key === " "
  ) {
    event.preventDefault();
  }

  keys[key] = true;
});

window.addEventListener("keyup", (event) => {
  keys[event.key.toLowerCase()] = false;
});

function getMovementInput() {
  let dx = 0;
  let dy = 0;

  if (keys["arrowup"] || keys["w"]) dy -= 1;
  if (keys["arrowdown"] || keys["s"]) dy += 1;
  if (keys["arrowleft"] || keys["a"]) dx -= 1;
  if (keys["arrowright"] || keys["d"]) dx += 1;

  return { dx, dy };
}

// =====================================================
// PLAYER MOVEMENT
// =====================================================

function canMoveTo(x, y) {
  const r = player.radius - 2;

  return (
    !isWall(x - r, y - r) &&
    !isWall(x + r, y - r) &&
    !isWall(x - r, y + r) &&
    !isWall(x + r, y + r)
  );
}

function movePlayer(dx, dy, deltaTime) {
  if (dx === 0 && dy === 0) {
    player.moving = false;
    return;
  }

  player.moving = true;

  const length = Math.hypot(dx, dy);

  dx /= length;
  dy /= length;

  if (Math.abs(dx) > Math.abs(dy)) {
    player.direction = dx < 0 ? "left" : "right";
  } else {
    player.direction = dy < 0 ? "up" : "down";
  }

  const moveX = dx * player.speed * deltaTime;
  const moveY = dy * player.speed * deltaTime;

  if (canMoveTo(player.x + moveX, player.y)) {
    player.x += moveX;
  }

  if (canMoveTo(player.x, player.y + moveY)) {
    player.y += moveY;
  }

  player.frameTimer += deltaTime;

  if (player.frameTimer > 0.13) {
    player.frame = (player.frame + 1) % 4;
    player.frameTimer = 0;
  }
}

// =====================================================
// PAGES
// =====================================================

function collectPages() {
  for (const page of pages) {
    if (page.found) continue;

    const px = page.x * TILE + TILE / 2;
    const py = page.y * TILE + TILE / 2;

    if (Math.hypot(player.x - px, player.y - py) < 23) {
      page.found = true;
      pagesFound++;

      monster.active = true;

      updatePageCounter();

      if (statusElement) {
        statusElement.textContent = "Something has awakened...";
      }
    }
  }
}

function updatePageCounter() {
  if (pagesElement) {
    pagesElement.textContent = `${pagesFound} / 3`;
  }
}

// =====================================================
// EXIT
// =====================================================

function checkExit() {
  const exitX = 18 * TILE + TILE / 2;
  const exitY = 9 * TILE + TILE / 2;

  if (Math.hypot(player.x - exitX, player.y - exitY) < 22) {
    if (pagesFound === 3) {
      winGame();
    } else if (statusElement) {
      statusElement.textContent = "The exit is locked. Find all 3 pages.";
    }
  }
}

// =====================================================
// MONSTER PATHFINDING - BFS
// =====================================================

function findPath(startX, startY, targetX, targetY) {
  const start = {
    x: Math.floor(startX / TILE),
    y: Math.floor(startY / TILE)
  };

  const target = {
    x: Math.floor(targetX / TILE),
    y: Math.floor(targetY / TILE)
  };

  const queue = [[start.x, start.y]];
  const visited = new Set();
  const previous = new Map();

  const keyOf = (x, y) => `${x},${y}`;

  visited.add(keyOf(start.x, start.y));

  const directions = [
    [0, -1],
    [0, 1],
    [-1, 0],
    [1, 0]
  ];

  while (queue.length > 0) {
    const [x, y] = queue.shift();

    if (x === target.x && y === target.y) {
      const path = [];
      let current = keyOf(x, y);

      while (previous.has(current)) {
        const [cx, cy] = current.split(",").map(Number);

        path.unshift({
          x: cx * TILE + TILE / 2,
          y: cy * TILE + TILE / 2
        });

        current = previous.get(current);
      }

      return path;
    }

    for (const [dx, dy] of directions) {
      const nx = x + dx;
      const ny = y + dy;
      const nextKey = keyOf(nx, ny);

      if (tileIsWall(nx, ny) || visited.has(nextKey)) {
        continue;
      }

      visited.add(nextKey);
      previous.set(nextKey, keyOf(x, y));
      queue.push([nx, ny]);
    }
  }

  return [];
}

function updateMonster(deltaTime) {
  if (!monster.active || gameOver || gameWon) return;

  pathTimer += deltaTime;

  if (pathTimer >= 0.35) {
    monsterPath = findPath(
      monster.x,
      monster.y,
      player.x,
      player.y
    );

    pathTimer = 0;
  }

  if (monsterPath.length > 0) {
    const target = monsterPath[0];

    const dx = target.x - monster.x;
    const dy = target.y - monster.y;
    const distance = Math.hypot(dx, dy);

    if (distance < 5) {
      monsterPath.shift();
    } else {
      const step = Math.min(monster.speed * deltaTime, distance);

      monster.x += (dx / distance) * step;
      monster.y += (dy / distance) * step;
    }
  }

  if (Math.hypot(monster.x - player.x, monster.y - player.y) < 27) {
    loseGame();
  }
}

// =====================================================
// GAME END
// =====================================================

function showMenu(title, message, buttonText) {
  if (menuTitle) menuTitle.textContent = title;
  if (menuText) menuText.textContent = message;
  if (startButton) startButton.textContent = buttonText;

  if (menu) menu.classList.remove("hidden");
}

function winGame() {
  if (gameOver || gameWon) return;

  gameWon = true;

  showMenu(
    "YOU ESCAPED",
    "You found all the pages and escaped the Whispering Hall.",
    "PLAY AGAIN"
  );
}

function loseGame() {
  if (gameOver || gameWon) return;

  gameOver = true;

  showMenu(
    "THE WHISPERING HALL",
    "The creature found you. The hall is silent again...",
    "TRY AGAIN"
  );
}

// =====================================================
// MAP DRAWING
// =====================================================

function drawMap() {
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const px = x * TILE;
      const py = y * TILE;

      if (map[y][x] === "#") {
        drawWall(px, py, x, y);
      } else {
        drawFloor(px, py, x, y);
      }
    }
  }
}

function drawFloor(x, y, col, row) {
  ctx.fillStyle = "#292a2b";
  ctx.fillRect(x, y, TILE, TILE);

  ctx.fillStyle = "rgba(255,255,255,0.025)";
  ctx.fillRect(x + 3, y + 3, TILE - 6, TILE - 6);

  if ((col + row) % 3 === 0) {
    ctx.fillStyle = "rgba(0,0,0,0.10)";
    ctx.fillRect(x + 5, y + 7, 2, 2);
    ctx.fillRect(x + 29, y + 26, 2, 2);
  }

  ctx.strokeStyle = "rgba(0,0,0,0.18)";
  ctx.strokeRect(x, y, TILE, TILE);
}

function drawWall(x, y, col, row) {
  ctx.fillStyle = "#171819";
  ctx.fillRect(x, y, TILE, TILE);

  ctx.fillStyle = "#252729";
  ctx.fillRect(x + 2, y + 2, TILE - 4, TILE - 4);

  ctx.fillStyle = "rgba(255,255,255,0.045)";
  ctx.fillRect(x + 4, y + 4, TILE - 8, 2);

  ctx.fillStyle = "rgba(0,0,0,0.22)";
  ctx.fillRect(x + 3, y + 30, TILE - 6, 5);

  ctx.strokeStyle = "#101112";
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, TILE, TILE);

  if ((col * 3 + row) % 5 === 0) {
    ctx.strokeStyle = "rgba(0,0,0,0.3)";
    ctx.beginPath();
    ctx.moveTo(x + 9, y + 12);
    ctx.lineTo(x + 15, y + 19);
    ctx.lineTo(x + 12, y + 25);
    ctx.stroke();
  }
}

// =====================================================
// DECORATIONS
// =====================================================

function drawRugs() {
  const rugs = [
    { x: 2, y: 2, w: 2, h: 1 },
    { x: 8, y: 3, w: 2, h: 1 },
    { x: 14, y: 7, w: 3, h: 1 },
    { x: 5, y: 9, w: 3, h: 1 }
  ];

  for (const rug of rugs) {
    const x = rug.x * TILE;
    const y = rug.y * TILE;
    const w = rug.w * TILE;
    const h = rug.h * TILE;

    ctx.fillStyle = "#332729";
    ctx.fillRect(x + 2, y + 4, w - 4, h - 8);

    ctx.strokeStyle = "#76534c";
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 5, y + 7, w - 10, h - 14);

    ctx.strokeStyle = "rgba(180,140,120,0.3)";
    ctx.beginPath();
    ctx.moveTo(x + 12, y + h / 2);
    ctx.lineTo(x + w - 12, y + h / 2);
    ctx.stroke();
  }
}

function drawFurniture() {
  const furniture = [
    { x: 2, y: 1, type: "table" },
    { x: 9, y: 2, type: "chair" },
    { x: 16, y: 3, type: "table" },
    { x: 2, y: 7, type: "chest" },
    { x: 14, y: 10, type: "chair" },
    { x: 7, y: 11, type: "chest" }
  ];

  for (const item of furniture) {
    const x = item.x * TILE;
    const y = item.y * TILE;

    if (item.type === "table") {
      ctx.fillStyle = "#30231f";
      ctx.fillRect(x + 5, y + 9, 30, 22);

      ctx.fillStyle = "#49352b";
      ctx.fillRect(x + 3, y + 5, 34, 8);

      ctx.fillStyle = "#211916";
      ctx.fillRect(x + 7, y + 29, 5, 7);
      ctx.fillRect(x + 29, y + 29, 5, 7);
    }

    if (item.type === "chair") {
      ctx.fillStyle = "#34251f";
      ctx.fillRect(x + 10, y + 8, 20, 23);

      ctx.fillStyle = "#51372b";
      ctx.fillRect(x + 8, y + 5, 24, 8);

      ctx.fillStyle = "#211815";
      ctx.fillRect(x + 12, y + 29, 4, 7);
      ctx.fillRect(x + 25, y + 29, 4, 7);
    }

    if (item.type === "chest") {
      ctx.fillStyle = "#302019";
      ctx.fillRect(x + 4, y + 14, 32, 19);

      ctx.fillStyle = "#563729";
      ctx.fillRect(x + 4, y + 10, 32, 8);

      ctx.fillStyle = "#a18a59";
      ctx.fillRect(x + 18, y + 17, 4, 7);

      ctx.strokeStyle = "#17110e";
      ctx.strokeRect(x + 4, y + 10, 32, 23);
    }
  }
}

function drawWallDecorations() {
  const pictures = [
    { x: 4, y: 0 },
    { x: 10, y: 0 },
    { x: 15, y: 0 },
    { x: 0, y: 5 },
    { x: 19, y: 6 }
  ];

  for (const item of pictures) {
    if (!tileIsWall(item.x, item.y)) continue;

    const x = item.x * TILE;
    const y = item.y * TILE;

    ctx.fillStyle = "#241d1b";
    ctx.fillRect(x + 7, y + 7, 26, 27);

    ctx.strokeStyle = "#8c7250";
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 7, y + 7, 26, 27);

    ctx.fillStyle = "#55504b";
    ctx.fillRect(x + 12, y + 12, 16, 16);

    ctx.fillStyle = "#242323";
    ctx.beginPath();
    ctx.arc(x + 20, y + 19, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCobwebs() {
  const corners = [
    [1, 1],
    [18, 1],
    [1, 11],
    [18, 11],
    [8, 2],
    [12, 8]
  ];

  for (const [x, y] of corners) {
    if (!tileIsWall(x, y)) continue;

    const px = x * TILE;
    const py = y * TILE;

    ctx.strokeStyle = "rgba(190,190,180,0.22)";
    ctx.lineWidth = 1;

    ctx.beginPath();
    ctx.moveTo(px + 3, py + 3);
    ctx.lineTo(px + 25, py + 25);
    ctx.moveTo(px + 3, py + 3);
    ctx.lineTo(px + 30, py + 8);
    ctx.moveTo(px + 3, py + 3);
    ctx.lineTo(px + 8, py + 30);
    ctx.stroke();
  }
}

function drawAllDecorations() {
  drawRugs();
  drawFurniture();
  drawWallDecorations();
  drawCobwebs();
}

// =====================================================
// WALL-MOUNTED CANDLES
// face = direction the flame points toward the corridor
// =====================================================

const wallCandles = [
  { x: 6, y: 1, face: "left" },
  { x: 13, y: 1, face: "left" },
  { x: 3, y: 2, face: "left" },
  { x: 5, y: 3, face: "right" },
  { x: 6, y: 5, face: "left" },
  { x: 1, y: 6, face: "right" },
  { x: 7, y: 7, face: "left" },
  { x: 10, y: 8, face: "up" },
  { x: 12, y: 9, face: "left" },
  { x: 5, y: 10, face: "up" }
];

function getCandlePosition(candle) {
  const cx = candle.x * TILE;
  const cy = candle.y * TILE;

  if (candle.face === "left") {
    return { x: cx + 8, y: cy + 20 };
  }

  if (candle.face === "right") {
    return { x: cx + 32, y: cy + 20 };
  }

  if (candle.face === "up") {
    return { x: cx + 20, y: cy + 8 };
  }

  return { x: cx + 20, y: cy + 32 };
}

function drawWallCandles() {
  for (const candle of wallCandles) {
    const { x, y } = getCandlePosition(candle);

    ctx.save();

    // Metal bracket fixed to the wall
    ctx.fillStyle = "#4a4640";

    if (candle.face === "left" || candle.face === "right") {
      ctx.fillRect(x - 5, y - 3, 10, 6);
    } else {
      ctx.fillRect(x - 3, y - 5, 6, 10);
    }

    // Candle holder
    ctx.fillStyle = "#746044";
    ctx.fillRect(x - 6, y + 3, 12, 3);

    // Wax candle
    ctx.fillStyle = "#d7d0bb";
    ctx.fillRect(x - 3, y - 9, 6, 13);

    // Wax shadow
    ctx.fillStyle = "#a9a18f";
    ctx.fillRect(x + 1, y - 8, 2, 11);

    // Flame
    const flicker = Math.sin(animationTime * 9 + candle.x) * 1.5;

    ctx.fillStyle = "#fff3ce";
    ctx.beginPath();
    ctx.ellipse(
      x,
      y - 12 + flicker,
      3,
      5 + flicker * 0.2,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.ellipse(x, y - 12 + flicker, 1.2, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

// =====================================================
// PAGES DRAWING
// =====================================================

function drawPages() {
  for (const page of pages) {
    if (page.found) continue;

    const x = page.x * TILE + TILE / 2;
    const y = page.y * TILE + TILE / 2;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.12);

    ctx.fillStyle = "#d7d0b9";
    ctx.fillRect(-7, -10, 14, 20);

    ctx.fillStyle = "#777064";
    ctx.fillRect(-4, -5, 8, 1);
    ctx.fillRect(-4, -1, 8, 1);
    ctx.fillRect(-4, 3, 6, 1);

    ctx.restore();
  }
}

// =====================================================
// EXIT DRAWING
// =====================================================

function drawExit() {
  const x = 18 * TILE;
  const y = 9 * TILE;

  const unlocked = pagesFound === 3;

  ctx.fillStyle = unlocked ? "#31513d" : "#30201e";
  ctx.fillRect(x + 5, y + 3, 30, 36);

  ctx.strokeStyle = unlocked ? "#83c99a" : "#70504a";
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 5, y + 3, 30, 36);

  ctx.fillStyle = unlocked ? "#b8e6b8" : "#9c7770";
  ctx.beginPath();
  ctx.arc(x + 28, y + 21, 2, 0, Math.PI * 2);
  ctx.fill();

  if (unlocked) {
    ctx.fillStyle = "rgba(170,255,190,0.15)";
    ctx.fillRect(x, y, TILE, TILE);
  }
}

// =====================================================
// MONSTER DRAWING
// =====================================================

function drawMonster() {
  const x = monster.x;
  const y = monster.y;

  ctx.save();

  // Shadow
  ctx.fillStyle = "rgba(0,0,0,0.5)";
  ctx.beginPath();
  ctx.ellipse(x, y + 11, 15, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Body
  ctx.fillStyle = "#171518";
  ctx.beginPath();
  ctx.ellipse(x, y, 12, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Head
  ctx.fillStyle = "#282027";
  ctx.beginPath();
  ctx.ellipse(x, y - 11, 11, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eyes
  ctx.fillStyle = "#b7d6c5";
  ctx.fillRect(x - 6, y - 14, 4, 3);
  ctx.fillRect(x + 2, y - 14, 4, 3);

  // Dark mouth
  ctx.fillStyle = "#080708";
  ctx.fillRect(x - 4, y - 5, 8, 4);

  // Long arms
  ctx.strokeStyle = "#171518";
  ctx.lineWidth = 5;

  ctx.beginPath();
  ctx.moveTo(x - 8, y - 1);
  ctx.lineTo(x - 16, y + 10);
  ctx.moveTo(x + 8, y - 1);
  ctx.lineTo(x + 16, y + 10);
  ctx.stroke();

  ctx.restore();
}

// =====================================================
// PLAYER DRAWING
// =====================================================

function drawPlayer() {
  if (playerSpriteReady) {
    const frameWidth = playerSprite.naturalWidth / 4;
    const frameHeight = playerSprite.naturalHeight / 4;

    const row = directionRows[player.direction] ?? 0;
    const frame = player.moving ? player.frame : 0;

    const sx = frame * frameWidth;
    const sy = row * frameHeight;

    const drawWidth = 34;
    const drawHeight = 38;

    ctx.drawImage(
      playerSprite,
      sx,
      sy,
      frameWidth,
      frameHeight,
      player.x - drawWidth / 2,
      player.y - drawHeight / 2,
      drawWidth,
      drawHeight
    );
  } else {
    // Simple fallback if the sprite image is missing
    ctx.save();

    ctx.fillStyle = "#090a0c";
    ctx.beginPath();
    ctx.ellipse(player.x, player.y + 3, 10, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#171719";
    ctx.beginPath();
    ctx.arc(player.x, player.y - 9, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#050506";
    ctx.beginPath();
    ctx.arc(player.x - 2, player.y - 12, 10, Math.PI, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

// =====================================================
// LIGHTING
// =====================================================

function createLightHole(x, y, radius) {
  const gradient = ctx.createRadialGradient(
    x, y, radius * 0.12,
    x, y, radius
  );

  gradient.addColorStop(0, "rgba(0,0,0,1)");
  gradient.addColorStop(0.55, "rgba(0,0,0,0.92)");
  gradient.addColorStop(1, "rgba(0,0,0,0)");

  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function drawWhiteGlow(x, y, radius, alpha) {
  const gradient = ctx.createRadialGradient(
    x, y, 0,
    x, y, radius
  );

  gradient.addColorStop(0, `rgba(255,255,245,${alpha})`);
  gradient.addColorStop(0.45, `rgba(245,247,255,${alpha * 0.35})`);
  gradient.addColorStop(1, "rgba(255,255,255,0)");

  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function drawDarkness() {
  ctx.save();

  // Dark layer
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "rgba(0,0,0,0.89)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Reveal the area around the player
  ctx.globalCompositeOperation = "destination-out";

  const playerLightRadius = monster.active ? 112 : 138;
  createLightHole(player.x, player.y, playerLightRadius);

  // Reveal the area around every wall candle
  for (const candle of wallCandles) {
    const pos = getCandlePosition(candle);

    let lightX = pos.x;
    let lightY = pos.y;

    if (candle.face === "left") lightX -= 17;
    if (candle.face === "right") lightX += 17;
    if (candle.face === "up") lightY -= 17;
    if (candle.face === "down") lightY += 17;

    createLightHole(lightX, lightY, 43);
  }

  // Restore normal drawing mode
  ctx.globalCompositeOperation = "source-over";

  // Soft white light around player
  ctx.globalCompositeOperation = "screen";
  drawWhiteGlow(player.x, player.y, playerLightRadius * 0.88, 0.12);

  // Slight candle glow
  for (const candle of wallCandles) {
    const pos = getCandlePosition(candle);

    let lightX = pos.x;
    let lightY = pos.y;

    if (candle.face === "left") lightX -= 17;
    if (candle.face === "right") lightX += 17;
    if (candle.face === "up") lightY -= 17;
    if (candle.face === "down") lightY += 17;

    drawWhiteGlow(lightX, lightY, 37, 0.12);
  }

  ctx.restore();
}

// =====================================================
// ATMOSPHERE
// =====================================================

function drawVignette() {
  const gradient = ctx.createRadialGradient(
    canvas.width / 2,
    canvas.height / 2,
    100,
    canvas.width / 2,
    canvas.height / 2,
    520
  );

  gradient.addColorStop(0, "rgba(0,0,0,0)");
  gradient.addColorStop(1, "rgba(0,0,0,0.36)");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawMonsterWarning() {
  if (!monster.active || gameOver || gameWon) return;

  const distance = Math.hypot(
    monster.x - player.x,
    monster.y - player.y
  );

  if (distance < 150) {
    const alpha = 0.12 + Math.sin(animationTime * 8) * 0.06;

    ctx.fillStyle = `rgba(120,0,0,${alpha})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
}

// =====================================================
// MAIN DRAW
// =====================================================

function drawGame() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawMap();

  // Decorations are drawn before the player
  drawAllDecorations();
  drawExit();
  drawPages();

  // Wall candles are attached to wall tiles
  drawWallCandles();

  // Darkness and light
  drawDarkness();

  // Monster
  if (monster.active) {
    drawMonster();
  }

  // Player is drawn last, so the player appears in front
  // of the candles when walking past them.
  drawPlayer();

  drawMonsterWarning();
  drawVignette();
}

// =====================================================
// UPDATE
// =====================================================

function update(deltaTime) {
  if (!gameStarted || gameOver || gameWon) return;

  animationTime += deltaTime;

  const movement = getMovementInput();

  movePlayer(
    movement.dx,
    movement.dy,
    deltaTime
  );

  collectPages();
  checkExit();
  updateMonster(deltaTime);
}

// =====================================================
// GAME LOOP
// =====================================================

function gameLoop(timestamp) {
  const deltaTime = Math.min(
    (timestamp - lastTime) / 1000 || 0,
    0.04
  );

  lastTime = timestamp;

  update(deltaTime);
  drawGame();

  requestAnimationFrame(gameLoop);
}

// =====================================================
// RESTART
// =====================================================

function restartGame() {
  player.x = 60;
  player.y = 60;
  player.direction = "down";
  player.moving = false;
  player.frame = 0;
  player.frameTimer = 0;

  monster.x = 17 * TILE + TILE / 2;
  monster.y = 11 * TILE + TILE / 2;
  monster.active = false;

  pages.forEach(page => {
    page.found = false;
  });

  pagesFound = 0;
  monsterPath = [];
  pathTimer = 0;

  gameOver = false;
  gameWon = false;
  gameStarted = true;

  animationTime = 0;
  lastTime = 0;

  for (const key in keys) {
    keys[key] = false;
  }

  updatePageCounter();

  if (statusElement) {
    statusElement.textContent = "Find the 3 missing pages.";
  }

  if (menu) {
    menu.classList.add("hidden");
  }
}

// =====================================================
// START BUTTON
// =====================================================

if (startButton) {
  startButton.addEventListener("click", () => {
    restartGame();
  });
}

// Initial screen
if (menuTitle) {
  menuTitle.textContent = "THE WHISPERING HALL";
}

if (menuText) {
  menuText.textContent =
    "Find the three missing pages. Something is waiting in the darkness.";
}

if (startButton) {
  startButton.textContent = "START";
}

updatePageCounter();
drawGame();
requestAnimationFrame(gameLoop);
