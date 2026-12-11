
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const menu = document.getElementById("menu");
const menuTitle = document.getElementById("menuTitle");
const menuText = document.getElementById("menuText");
const startButton = document.getElementById("startButton");
const pagesLabel = document.getElementById("pages");
const statusLabel = document.getElementById("status");

const WIDTH = 800;
const HEIGHT = 520;
const TILE = 40;

canvas.width = WIDTH;
canvas.height = HEIGHT;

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

const COLS = 20;
const ROWS = 13;

// ==========================================
// SPRITES
// ==========================================

const playerSprite = new Image();
playerSprite.src = "player-sprites.png";

const monsterSprite = new Image();
monsterSprite.src = "monster-sprites.png";

let playerFrameWidth = 0;
let playerFrameHeight = 0;
let monsterFrameWidth = 0;
let monsterFrameHeight = 0;

let playerFrameBounds = [];
let monsterFrameBounds = [];

function getFrameBounds(image, fw, fh) {
  const bounds = [];

  try {
    const temp = document.createElement("canvas");
    temp.width = fw;
    temp.height = fh;

    const tctx = temp.getContext("2d", {
      willReadFrequently: true
    });

    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        tctx.clearRect(0, 0, fw, fh);

        tctx.drawImage(
          image,
          col * fw,
          row * fh,
          fw,
          fh,
          0,
          0,
          fw,
          fh
        );

        const data = tctx.getImageData(0, 0, fw, fh).data;

        let minX = fw;
        let minY = fh;
        let maxX = -1;
        let maxY = -1;

        for (let y = 0; y < fh; y++) {
          for (let x = 0; x < fw; x++) {
            const alpha = data[(y * fw + x) * 4 + 3];

            if (alpha > 20) {
              minX = Math.min(minX, x);
              minY = Math.min(minY, y);
              maxX = Math.max(maxX, x);
              maxY = Math.max(maxY, y);
            }
          }
        }

        if (maxX < 0) {
          bounds.push({ x: 0, y: 0, w: fw, h: fh });
        } else {
          bounds.push({
            x: minX,
            y: minY,
            w: maxX - minX + 1,
            h: maxY - minY + 1
          });
        }
      }
    }
  } catch (error) {
    console.warn("Sprite frame inspection failed:", error);

    for (let i = 0; i < 16; i++) {
      bounds.push({ x: 0, y: 0, w: fw, h: fh });
    }
  }

  return bounds;
}

function preparePlayerSprite() {
  if (!playerSprite.naturalWidth) return;

  playerFrameWidth = playerSprite.naturalWidth / 4;
  playerFrameHeight = playerSprite.naturalHeight / 4;

  playerFrameBounds = getFrameBounds(
    playerSprite,
    playerFrameWidth,
    playerFrameHeight
  );
}

function prepareMonsterSprite() {
  if (!monsterSprite.naturalWidth) return;

  monsterFrameWidth = monsterSprite.naturalWidth / 4;
  monsterFrameHeight = monsterSprite.naturalHeight / 4;

  monsterFrameBounds = getFrameBounds(
    monsterSprite,
    monsterFrameWidth,
    monsterFrameHeight
  );
}

playerSprite.onload = preparePlayerSprite;
monsterSprite.onload = prepareMonsterSprite;

// ==========================================
// PLAYER
// ==========================================

const player = {
  x: 60,
  y: 60,
  radius: 10,
  speed: 145,
  direction: "down",
  frame: 0,
  animationTimer: 0,
  moving: false
};

const playerDirections = {
  down: 0,
  left: 1,
  right: 2,
  up: 3
};

// ==========================================
// MONSTER
// ==========================================

const monster = {
  x: 17 * TILE + 20,
  y: 11 * TILE + 20,
  speed: 47,
  direction: "down",
  frame: 0,
  animationTimer: 0,
  active: false,
  path: [],
  pathTimer: 0
};

const monsterDirections = {
  down: 0,
  left: 1,
  right: 2,
  up: 3
};

// ==========================================
// PAGES
// ==========================================

const pages = [
  { x: 3, y: 3, found: false },
  { x: 14, y: 5, found: false },
  { x: 2, y: 9, found: false }
];

let collectedPages = 0;
let gameRunning = false;
let gameEnded = false;
let lastTime = 0;
let animationTime = 0;

// ==========================================
// DECORATIONS
// ==========================================

const candles = [
  { x: 3, y: 1, phase: 0.2 },
  { x: 12, y: 1, phase: 1.3 },
  { x: 2, y: 5, phase: 2.1 },
  { x: 10, y: 7, phase: 0.8 },
  { x: 16, y: 8, phase: 2.7 },
  { x: 5, y: 11, phase: 1.8 },
  { x: 14, y: 11, phase: 0.5 }
];

const furniture = [
  { x: 5, y: 1, type: "table" },
  { x: 8, y: 3, type: "shelf" },
  { x: 2, y: 7, type: "table" },
  { x: 14, y: 7, type: "shelf" },
  { x: 8, y: 11, type: "table" }
];

const cobwebs = [
  { x: 0, y: 0 },
  { x: 19, y: 0 },
  { x: 0, y: 12 },
  { x: 19, y: 12 },
  { x: 7, y: 4 },
  { x: 12, y: 8 }
];

// ==========================================
// INPUT
// ==========================================

const keys = {};

window.addEventListener("keydown", event => {
  const key = event.key.toLowerCase();

  if ([
    "arrowup", "arrowdown",
    "arrowleft", "arrowright", " "
  ].includes(key)) {
    event.preventDefault();
  }

  keys[key] = true;
});

window.addEventListener("keyup", event => {
  keys[event.key.toLowerCase()] = false;
});

window.addEventListener("blur", () => {
  for (const key in keys) keys[key] = false;
});

// ==========================================
// COLLISION
// ==========================================

function isWallAtPixel(x, y) {
  const col = Math.floor(x / TILE);
  const row = Math.floor(y / TILE);

  if (row < 0 || row >= ROWS || col < 0 || col >= COLS) {
    return true;
  }

  return map[row][col] === "#";
}

function canMoveTo(x, y) {
  const r = player.radius;

  return (
    !isWallAtPixel(x - r, y - r) &&
    !isWallAtPixel(x + r, y - r) &&
    !isWallAtPixel(x - r, y + r) &&
    !isWallAtPixel(x + r, y + r)
  );
}

// ==========================================
// PLAYER MOVEMENT
// ==========================================

function updatePlayer(dt) {
  let dx = 0;
  let dy = 0;

  if (keys["arrowup"] || keys["w"]) dy--;
  if (keys["arrowdown"] || keys["s"]) dy++;
  if (keys["arrowleft"] || keys["a"]) dx--;
  if (keys["arrowright"] || keys["d"]) dx++;

  player.moving = dx !== 0 || dy !== 0;

  if (!player.moving) {
    player.frame = 0;
    player.animationTimer = 0;
    return;
  }

  const length = Math.hypot(dx, dy);
  dx /= length;
  dy /= length;

  if (Math.abs(dx) > Math.abs(dy)) {
    player.direction = dx < 0 ? "left" : "right";
  } else {
    player.direction = dy < 0 ? "up" : "down";
  }

  const mx = dx * player.speed * dt;
  const my = dy * player.speed * dt;

  if (canMoveTo(player.x + mx, player.y)) {
    player.x += mx;
  }

  if (canMoveTo(player.x, player.y + my)) {
    player.y += my;
  }

  player.animationTimer += dt;

  if (player.animationTimer >= 0.12) {
    player.animationTimer = 0;
    player.frame = (player.frame + 1) % 4;
  }
}

// ==========================================
// SPRITE DRAWING
// ==========================================

function drawAlignedSprite(
  image, fw, fh, bounds,
  directionRow, frame, x, y, width, height
) {
  if (!image.complete || !image.naturalWidth) return;

  const index = directionRow * 4 + frame;

  const b = bounds[index] || {
    x: 0, y: 0, w: fw, h: fh
  };

  let maxW = fw;
  let maxH = fh;

  if (bounds.length) {
    maxW = Math.max(...bounds.map(v => v.w));
    maxH = Math.max(...bounds.map(v => v.h));
  }

  const scale = Math.min(width / maxW, height / maxH);
  const dw = b.w * scale;
  const dh = b.h * scale;

  ctx.drawImage(
    image,
    (index % 4) * fw + b.x,
    Math.floor(index / 4) * fh + b.y,
    b.w,
    b.h,
    x - dw / 2,
    y - dh,
    dw,
    dh
  );
}

function drawPlayer() {
  if (playerSprite.complete && playerSprite.naturalWidth) {
    drawAlignedSprite(
      playerSprite,
      playerFrameWidth,
      playerFrameHeight,
      playerFrameBounds,
      playerDirections[player.direction],
      player.frame,
      player.x,
      player.y + 8,
      35,
      43
    );
  } else {
    ctx.fillStyle = "#ded8ca";
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawMonster() {
  if (monsterSprite.complete && monsterSprite.naturalWidth) {
    drawAlignedSprite(
      monsterSprite,
      monsterFrameWidth,
      monsterFrameHeight,
      monsterFrameBounds,
      monsterDirections[monster.direction],
      monster.frame,
      monster.x,
      monster.y + 8,
      48,
      52
    );
  } else {
    ctx.fillStyle = "#4b1010";
    ctx.beginPath();
    ctx.arc(monster.x, monster.y, 16, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ==========================================
// MAP
// ==========================================

function drawFloor(x, y) {
  ctx.fillStyle = "#292624";
  ctx.fillRect(x, y, TILE, TILE);

  ctx.strokeStyle = "rgba(0,0,0,0.17)";
  ctx.strokeRect(x, y, TILE, TILE);

  ctx.fillStyle = "rgba(0,0,0,0.12)";
  ctx.fillRect(x + 7, y + 8, 2, 2);
  ctx.fillRect(x + 29, y + 27, 3, 2);

  const seed = Math.floor(x * 7 + y * 13);

  if (seed % 9 === 0) {
    ctx.strokeStyle = "rgba(9,8,8,0.45)";
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 15);
    ctx.lineTo(x + 15, y + 21);
    ctx.lineTo(x + 12, y + 28);
    ctx.stroke();
  }
}

function drawWall(x, y) {
  ctx.fillStyle = "#171615";
  ctx.fillRect(x, y, TILE, TILE);

  ctx.fillStyle = "#302b27";
  ctx.fillRect(x + 2, y + 2, TILE - 4, TILE - 4);

  ctx.fillStyle = "rgba(0,0,0,0.28)";
  ctx.fillRect(x + 4, y + 29, TILE - 8, 5);

  ctx.strokeStyle = "rgba(0,0,0,0.5)";
  ctx.strokeRect(x, y, TILE, TILE);

  if ((x + y) % 5 === 0) {
    ctx.strokeStyle = "rgba(8,7,7,0.4)";
    ctx.beginPath();
    ctx.moveTo(x + 10, y + 9);
    ctx.lineTo(x + 14, y + 18);
    ctx.lineTo(x + 11, y + 24);
    ctx.stroke();
  }
}

function drawMap() {
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const x = col * TILE;
      const y = row * TILE;

      if (map[row][col] === "#") {
        drawWall(x, y);
      } else {
        drawFloor(x, y);
      }
    }
  }
}

// ==========================================
// FURNITURE
// ==========================================

function drawFurniture(item) {
  const x = item.x * TILE;
  const y = item.y * TILE;

  if (item.type === "table") {
    ctx.fillStyle = "#100d0b";
    ctx.fillRect(x + 7, y + 19, 27, 14);

    ctx.fillStyle = "#493020";
    ctx.fillRect(x + 5, y + 15, 30, 7);

    ctx.fillStyle = "#765037";
    ctx.fillRect(x + 8, y + 16, 24, 3);

    ctx.fillStyle = "#21150f";
    ctx.fillRect(x + 9, y + 32, 4, 6);
    ctx.fillRect(x + 28, y + 32, 4, 6);

    ctx.fillStyle = "#672b28";
    ctx.fillRect(x + 17, y + 9, 10, 6);
  }

  if (item.type === "shelf") {
    ctx.fillStyle = "#100c0a";
    ctx.fillRect(x + 5, y + 5, 30, 32);

    ctx.fillStyle = "#543725";
    ctx.fillRect(x + 7, y + 6, 26, 29);

    ctx.fillStyle = "#25170f";
    ctx.fillRect(x + 8, y + 15, 24, 3);
    ctx.fillRect(x + 8, y + 25, 24, 3);

    const colors = [
      "#71332b", "#88704b", "#394d40",
      "#46364e", "#76513b"
    ];

    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = colors[i];
      ctx.fillRect(x + 9 + i * 4, y + 8, 3, 7);
      ctx.fillRect(x + 9 + i * 4, y + 18, 3, 6);
    }
  }
}

function drawAllFurniture() {
  furniture.forEach(drawFurniture);
}

// ==========================================
// COBWEBS
// ==========================================

function drawCobweb(web) {
  const x = web.x * TILE;
  const y = web.y * TILE;

  ctx.strokeStyle = "rgba(190,180,160,0.25)";
  ctx.lineWidth = 0.8;

  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 24, y + 24);
  ctx.moveTo(x + 40, y);
  ctx.lineTo(x + 16, y + 24);
  ctx.moveTo(x, y + 12);
  ctx.lineTo(x + 25, y + 12);
  ctx.moveTo(x + 12, y);
  ctx.lineTo(x + 12, y + 25);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(x, y, 12, 0, Math.PI / 2);
  ctx.arc(x, y, 20, 0, Math.PI / 2);
  ctx.stroke();
}

function drawAllCobwebs() {
  cobwebs.forEach(drawCobweb);
}

// ==========================================
// CANDLES
// ==========================================

function candlePosition(candle) {
  return {
    x: candle.x * TILE + TILE / 2,
    y: candle.y * TILE + TILE / 2
  };
}

function drawCandle(candle) {
  const pos = candlePosition(candle);
  const flicker = Math.sin(animationTime * 9 + candle.phase);
  const flameHeight = 7 + flicker * 1.5;

  ctx.fillStyle = "#29201a";
  ctx.fillRect(pos.x - 5, pos.y + 5, 10, 5);

  ctx.fillStyle = "#8a673e";
  ctx.fillRect(pos.x - 4, pos.y + 3, 8, 3);

  ctx.fillStyle = "#c5b99a";
  ctx.fillRect(pos.x - 3, pos.y - 4, 6, 10);

  ctx.fillStyle = "#e1d2ad";
  ctx.fillRect(pos.x - 2, pos.y - 4, 2, 8);

  ctx.strokeStyle = "#21150f";
  ctx.beginPath();
  ctx.moveTo(pos.x, pos.y - 4);
  ctx.lineTo(pos.x, pos.y - 7);
  ctx.stroke();

  ctx.fillStyle = "#d66a22";
  ctx.beginPath();
  ctx.ellipse(
    pos.x, pos.y - 9,
    3, flameHeight / 2,
    flicker * 0.1,
    0, Math.PI * 2
  );
  ctx.fill();

  ctx.fillStyle = "#ffe6a0";
  ctx.beginPath();
  ctx.ellipse(
    pos.x, pos.y - 9,
    1.4, 3, 0, 0, Math.PI * 2
  );
  ctx.fill();
}

function drawAllCandles() {
  candles.forEach(drawCandle);
}

// ==========================================
// EXIT
// ==========================================

function drawExit() {
  const x = 18 * TILE;
  const y = 9 * TILE;
  const unlocked = collectedPages >= 3;

  ctx.fillStyle = unlocked ? "#28452d" : "#291b1a";
  ctx.fillRect(x + 5, y + 3, 30, 36);

  ctx.strokeStyle = unlocked ? "#8cc77d" : "#6a3430";
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 5, y + 3, 30, 36);

  ctx.fillStyle = unlocked ? "#a7d78a" : "#9b4940";
  ctx.beginPath();
  ctx.arc(x + 28, y + 21, 2, 0, Math.PI * 2);
  ctx.fill();

  if (unlocked) {
    ctx.shadowColor = "#9be58c";
    ctx.shadowBlur = 14;
    ctx.strokeStyle = "#b6e9a5";
    ctx.strokeRect(x + 8, y + 6, 24, 30);
    ctx.shadowBlur = 0;
  }
}

// ==========================================
// PAGES
// ==========================================

function drawPages() {
  pages.forEach(page => {
    if (page.found) return;

    const x = page.x * TILE + TILE / 2;
    const y = page.y * TILE + TILE / 2;
    const wave = Math.sin(animationTime * 3 + page.x) * 2;

    ctx.save();
    ctx.translate(x, y + wave);
    ctx.rotate(-0.12);

    ctx.shadowColor = "#e5d6a0";
    ctx.shadowBlur = 9;

    ctx.fillStyle = "#d6c79e";
    ctx.fillRect(-7, -9, 14, 18);

    ctx.shadowBlur = 0;

    ctx.strokeStyle = "#79694c";
    ctx.strokeRect(-7, -9, 14, 18);

    ctx.strokeStyle = "#75674c";
    ctx.beginPath();
    ctx.moveTo(-4, -4);
    ctx.lineTo(4, -4);
    ctx.moveTo(-4, 0);
    ctx.lineTo(3, 0);
    ctx.moveTo(-4, 4);
    ctx.lineTo(2, 4);
    ctx.stroke();

    ctx.restore();
  });
}

function checkPages() {
  pages.forEach(page => {
    if (page.found) return;

    const px = page.x * TILE + TILE / 2;
    const py = page.y * TILE + TILE / 2;

    if (Math.hypot(player.x - px, player.y - py) < 23) {
      page.found = true;
      collectedPages++;

      if (pagesLabel) {
        pagesLabel.textContent = `Pages: ${collectedPages}/3`;
      }

      if (statusLabel) {
        statusLabel.textContent =
          collectedPages === 3
            ? "The exit is unlocked..."
            : "You found a page...";
      }

      if (collectedPages === 1) {
        monster.active = true;
      }
    }
  });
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

  const queue = [start];
  const visited = new Set();
  const previous = new Map();

  const key = (x, y) => `${x},${y}`;

  visited.add(key(start.x, start.y));

  const directions = [
    [0, -1], [0, 1],
    [-1, 0], [1, 0]
  ];

  while (queue.length > 0) {
    const current = queue.shift();

    if (current.x === target.x && current.y === target.y) {
      const path = [];
      let currentKey = key(target.x, target.y);

      while (currentKey !== key(start.x, start.y)) {
        const [x, y] = currentKey.split(",").map(Number);

        path.unshift({
          x: x * TILE + TILE / 2,
          y: y * TILE + TILE / 2
        });

        currentKey = previous.get(currentKey);
        if (!currentKey) break;
      }

      return path;
    }

    for (const [dx, dy] of directions) {
      const nx = current.x + dx;
      const ny = current.y + dy;

      if (
        nx < 0 || nx >= COLS ||
        ny < 0 || ny >= ROWS ||
        map[ny][nx] === "#"
      ) continue;

      const nextKey = key(nx, ny);

      if (visited.has(nextKey)) continue;

      visited.add(nextKey);
      previous.set(nextKey, key(current.x, current.y));
      queue.push({ x: nx, y: ny });
    }
  }

  return [];
}

// ==========================================
// MONSTER
// ==========================================

function updateMonster(dt) {
  if (!monster.active) return;

  monster.pathTimer -= dt;

  if (monster.pathTimer <= 0) {
    monster.path = findPath(
      monster.x, monster.y,
      player.x, player.y
    );

    monster.pathTimer = 0.35;
  }

  if (monster.path.length === 0) return;

  const target = monster.path[0];
  const dx = target.x - monster.x;
  const dy = target.y - monster.y;
  const distance = Math.hypot(dx, dy);

  if (distance < 5) {
    monster.path.shift();
    return;
  }

  const vx = dx / distance;
  const vy = dy / distance;

  if (Math.abs(vx) > Math.abs(vy)) {
    monster.direction = vx < 0 ? "left" : "right";
  } else {
    monster.direction = vy < 0 ? "up" : "down";
  }

  monster.x += vx * monster.speed * dt;
  monster.y += vy * monster.speed * dt;

  monster.animationTimer += dt;

  if (monster.animationTimer >= 0.16) {
    monster.animationTimer = 0;
    monster.frame = (monster.frame + 1) % 4;
  }

  if (Math.hypot(
    player.x - monster.x,
    player.y - monster.y
  ) < 27) {
    endGame(false);
  }
}

// ==========================================
// LIGHTING
// ==========================================

function eraseLight(x, y, radius, strength = 1) {
  const gradient = ctx.createRadialGradient(
    x, y, 3,
    x, y, radius
  );

  gradient.addColorStop(0, `rgba(0,0,0,${strength})`);
  gradient.addColorStop(0.5, `rgba(0,0,0,${strength * 0.85})`);
  gradient.addColorStop(0.8, `rgba(0,0,0,${strength * 0.35})`);
  gradient.addColorStop(1, "rgba(0,0,0,0)");

  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function drawDarkness() {
  ctx.save();

  // Draw a dark layer over the entire game world.
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "rgba(0,0,0,0.94)";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Erase the darkness around the player and candles.
  ctx.globalCompositeOperation = "destination-out";

  const playerRadius = monster.active ? 125 : 165;

  eraseLight(
    player.x,
    player.y,
    playerRadius,
    1
  );

  candles.forEach(candle => {
    const pos = candlePosition(candle);
    const flicker = Math.sin(
      animationTime * 8 + candle.phase
    ) * 5;

    eraseLight(
      pos.x,
      pos.y - 8,
      48 + flicker,
      0.85
    );
  });

  ctx.restore();
}

// ==========================================
// RED MONSTER WARNING
// ==========================================

function drawMonsterWarning() {
  if (!monster.active) return;

  const distance = Math.hypot(
    player.x - monster.x,
    player.y - monster.y
  );

  if (distance > 220) return;

  const intensity = Math.max(0, 1 - distance / 220);
  const pulse = 0.035 + Math.sin(animationTime * 5) * 0.02;

  ctx.fillStyle = `rgba(115,0,0,${intensity * pulse})`;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
}

// ==========================================
// VIGNETTE
// ==========================================

function drawVignette() {
  const gradient = ctx.createRadialGradient(
    WIDTH / 2, HEIGHT / 2, 120,
    WIDTH / 2, HEIGHT / 2, 490
  );

  gradient.addColorStop(0, "rgba(0,0,0,0)");
  gradient.addColorStop(1, "rgba(0,0,0,0.5)");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
}

// ==========================================
// WIN / LOSE
// ==========================================

function endGame(won) {
  if (gameEnded) return;

  gameEnded = true;
  gameRunning = false;

  if (menu) menu.classList.remove("hidden");

  if (menuTitle) {
    menuTitle.textContent = won
      ? "YOU ESCAPED"
      : "IT FOUND YOU";
  }

  if (menuText) {
    menuText.textContent = won
      ? "You found all the pages and escaped the hall."
      : "The darkness has swallowed you. Try again...";
  }

  if (startButton) {
    startButton.textContent = "PLAY AGAIN";
  }
}

function checkExit() {
  if (collectedPages < 3) return;

  const exitX = 18 * TILE + TILE / 2;
  const exitY = 9 * TILE + TILE / 2;

  if (Math.hypot(
    player.x - exitX,
    player.y - exitY
  ) < 24) {
    endGame(true);
  }
}

// ==========================================
// DRAW GAME
// ==========================================

function drawGame() {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);

  drawMap();
  drawAllFurniture();
  drawAllCobwebs();

  drawExit();
  drawPages();

  if (monster.active) {
    drawMonster();
  }

  drawPlayer();

  // Darkness must be drawn after the world.
  drawDarkness();

  // Draw candle flames on top of the darkness.
  drawAllCandles();

  drawMonsterWarning();
  drawVignette();
}

// ==========================================
// UPDATE
// ==========================================

function update(dt) {
  if (!gameRunning || gameEnded) return;

  animationTime += dt;

  updatePlayer(dt);
  checkPages();
  updateMonster(dt);
  checkExit();
}

// ==========================================
// GAME LOOP
// ==========================================

function gameLoop(timestamp) {
  const dt = Math.min(
    (timestamp - lastTime) / 1000 || 0,
    0.05
  );

  lastTime = timestamp;

  // Do not draw the game behind the starting menu.
  if (gameRunning && !gameEnded) {
    update(dt);
    drawGame();
  }

  requestAnimationFrame(gameLoop);
}

// ==========================================
// RESET
// ==========================================

function resetGame() {
  player.x = 60;
  player.y = 60;
  player.direction = "down";
  player.frame = 0;
  player.animationTimer = 0;
  player.moving = false;

  monster.x = 17 * TILE + 20;
  monster.y = 11 * TILE + 20;
  monster.direction = "down";
  monster.frame = 0;
  monster.animationTimer = 0;
  monster.active = false;
  monster.path = [];
  monster.pathTimer = 0;

  pages.forEach(page => page.found = false);

  collectedPages = 0;
  animationTime = 0;
  gameEnded = false;
  gameRunning = true;

  if (pagesLabel) {
    pagesLabel.textContent = "Pages: 0/3";
  }

  if (statusLabel) {
    statusLabel.textContent = "Find the three pages...";
  }

  if (menu) {
    menu.classList.add("hidden");
  }

  if (menuTitle) {
    menuTitle.textContent = "THE WHISPERING HALL";
  }

  if (menuText) {
    menuText.textContent =
      "Find the three pages and escape.";
  }

  if (startButton) {
    startButton.textContent = "START GAME";
  }

  lastTime = performance.now();
}

// ==========================================
// START BUTTON
// ==========================================

if (startButton) {
  startButton.addEventListener("click", resetGame);
}

// ==========================================
// INITIAL MENU
// ==========================================

if (menuTitle) {
  menuTitle.textContent = "THE WHISPERING HALL";
}

if (menuText) {
  menuText.textContent =
    "Three pages are hidden in this abandoned hall. Find them... and escape.";
}

if (startButton) {
  startButton.textContent = "START GAME";
}

// Keep the canvas blank until the player starts.
ctx.clearRect(0, 0, WIDTH, HEIGHT);

requestAnimationFrame(gameLoop);
