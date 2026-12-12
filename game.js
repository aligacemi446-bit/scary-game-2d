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

// =====================================
// PROCEDURAL HORROR AUDIO
// =====================================

let audioContext = null;
let masterVolume = null;
let audioReady = false;

let ambientOscillators = [];
let footstepTimer = 0;
let monsterSoundTimer = 0;

function initAudio() {
    const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) return;

    if (audioReady) {
        if (audioContext.state === "suspended") {
            audioContext.resume();
        }
        return;
    }

    audioContext = new AudioContextClass();

    masterVolume = audioContext.createGain();
    masterVolume.gain.value = 0.28;
    masterVolume.connect(audioContext.destination);

    // Deep ambient sound
    const frequencies = [48, 72, 96];

    frequencies.forEach((frequency, index) => {
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.type = index === 2 ? "triangle" : "sine";
        oscillator.frequency.value = frequency;

        gain.gain.value = [0.025, 0.009, 0.004][index];

        oscillator.connect(gain);
        gain.connect(masterVolume);
        oscillator.start();

        ambientOscillators.push({
            oscillator,
            gain
        });
    });

    // Slow atmospheric movement
    const lfo = audioContext.createOscillator();
    const lfoGain = audioContext.createGain();

    lfo.frequency.value = 0.12;
    lfoGain.gain.value = 0.008;

    lfo.connect(lfoGain);
    lfoGain.connect(ambientOscillators[0].gain.gain);
    lfo.start();

    audioReady = true;
}

function playTone(
    frequency,
    duration = 0.3,
    volume = 0.1,
    type = "sine"
) {
    if (!audioReady || !audioContext) return;

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    const now = audioContext.currentTime;

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(
        0.001,
        now + duration
    );

    oscillator.connect(gain);
    gain.connect(masterVolume);

    oscillator.start(now);
    oscillator.stop(now + duration);
}

function playPageSound() {
    if (!audioReady) return;

    const now = audioContext.currentTime;

    playTone(620, 0.18, 0.12, "sine");

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(880, now + 0.12);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.setValueAtTime(0.08, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(
        0.001,
        now + 0.38
    );

    oscillator.connect(gain);
    gain.connect(masterVolume);

    oscillator.start(now + 0.12);
    oscillator.stop(now + 0.4);
}

function playFootstep() {
    if (!audioReady) return;

    playTone(
        65 + Math.random() * 12,
        0.09,
        0.035,
        "triangle"
    );
}

function playMonsterSound() {
    if (!audioReady) return;

    playTone(42, 0.8, 0.055, "sawtooth");
    playTone(55, 0.65, 0.035, "sine");
}

function playEndSound(won) {
    if (!audioReady) return;

    if (won) {
        playTone(440, 0.5, 0.12);
        playTone(660, 0.8, 0.1);
    } else {
        playTone(110, 1.1, 0.15, "sawtooth");
        playTone(55, 1.3, 0.12, "sine");
    }
}

function updateAudio(dt) {
    if (!audioReady || !gameRunning) return;

    if (player.moving) {
        footstepTimer -= dt;

        if (footstepTimer <= 0) {
            playFootstep();
            footstepTimer = 0.38;
        }
    } else {
        footstepTimer = 0;
    }

    if (monster.active) {
        const distance = Math.hypot(
            player.x - monster.x,
            player.y - monster.y
        );

        if (distance < 230) {
            monsterSoundTimer -= dt;

            if (monsterSoundTimer <= 0) {
                playMonsterSound();
                monsterSoundTimer = 3 + Math.random() * 3;
            }
        }
    }
}

// =====================================
// MAP
// =====================================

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

// =====================================
// SPRITES
// =====================================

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
                    col * fw, row * fh,
                    fw, fh,
                    0, 0, fw, fh
                );

                const data = tctx.getImageData(
                    0, 0, fw, fh
                ).data;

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

                bounds.push(
                    maxX < 0
                        ? { x: 0, y: 0, w: fw, h: fh }
                        : {
                            x: minX,
                            y: minY,
                            w: maxX - minX + 1,
                            h: maxY - minY + 1
                        }
                );
            }
        }
    } catch (error) {
        console.warn("Could not align sprite:", error);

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

// =====================================
// PLAYER
// =====================================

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

// =====================================
// MONSTER
// =====================================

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

// =====================================
// PAGES
// =====================================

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

// =====================================
// DECORATIONS
// =====================================

const furniture = [
    { x: 5, y: 1, type: "table" },
    { x: 8, y: 3, type: "shelf" },
    { x: 2, y: 7, type: "table" },
    { x: 14, y: 7, type: "shelf" },
    { x: 8, y: 11, type: "table" }
];

const portraits = [
    { x: 4, y: 1, variant: 0 },
    { x: 11, y: 1, variant: 1 },
    { x: 4, y: 5, variant: 2 },
    { x: 15, y: 5, variant: 0 },
    { x: 5, y: 9, variant: 1 }
];

const mirrors = [
    { x: 10, y: 3 },
    { x: 17, y: 7 }
];

const clocks = [
    { x: 6, y: 3 },
    { x: 12, y: 9 }
];

const chains = [
    { x: 1, y: 3 },
    { x: 18, y: 5 },
    { x: 6, y: 9 }
];

const rugs = [
    { x: 3, y: 7, w: 2, h: 1 },
    { x: 10, y: 11, w: 3, h: 1 },
    { x: 14, y: 3, w: 2, h: 1 }
];

const chests = [
    { x: 4, y: 11 },
    { x: 17, y: 11 }
];

const chairs = [
    { x: 6, y: 7, angle: 0.2 },
    { x: 11, y: 5, angle: -0.3 }
];

const debris = [
    { x: 1, y: 8 },
    { x: 6, y: 5 },
    { x: 12, y: 7 },
    { x: 16, y: 10 },
    { x: 9, y: 9 }
];

const cobwebs = [
    { x: 0, y: 0 },
    { x: 19, y: 0 },
    { x: 0, y: 12 },
    { x: 19, y: 12 },
    { x: 7, y: 4 },
    { x: 12, y: 8 }
];

// =====================================
// INPUT
// =====================================

const keys = {};

window.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();

    if ([
        "arrowup",
        "arrowdown",
        "arrowleft",
        "arrowright",
        " "
    ].includes(key)) {
        event.preventDefault();
    }

    keys[key] = true;
});

window.addEventListener("keyup", event => {
    keys[event.key.toLowerCase()] = false;
});

window.addEventListener("blur", () => {
    for (const key in keys) {
        keys[key] = false;
    }
});

// =====================================
// COLLISION
// =====================================

function isWallAtPixel(x, y) {
    const col = Math.floor(x / TILE);
    const row = Math.floor(y / TILE);

    if (
        row < 0 || row >= ROWS ||
        col < 0 || col >= COLS
    ) {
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

// =====================================
// PLAYER MOVEMENT
// =====================================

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

// =====================================
// SPRITE DRAWING
// =====================================

function drawAlignedSprite(
    image, fw, fh, bounds,
    directionRow, frame,
    x, y, width, height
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
        b.w, b.h,
        x - dw / 2,
        y - dh,
        dw, dh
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
        ctx.arc(
            player.x, player.y,
            player.radius, 0, Math.PI * 2
        );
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
            60,
            65
        );
    } else {
        ctx.fillStyle = "#4b1010";
        ctx.beginPath();
        ctx.arc(monster.x, monster.y, 16, 0, Math.PI * 2);
        ctx.fill();
    }
}

// =====================================
// MAP AND FLOOR
// =====================================

function drawFloor(x, y) {
    ctx.fillStyle = "#292624";
    ctx.fillRect(x, y, TILE, TILE);

    ctx.strokeStyle = "rgba(0,0,0,0.2)";
    ctx.strokeRect(x, y, TILE, TILE);

    ctx.fillStyle = "rgba(0,0,0,0.15)";
    ctx.fillRect(x + 7, y + 8, 2, 2);
    ctx.fillRect(x + 29, y + 27, 3, 2);

    const seed = Math.floor(x * 7 + y * 13);

    if (seed % 9 === 0) {
        ctx.strokeStyle = "rgba(8,7,7,0.65)";
        ctx.lineWidth = 1;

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

    ctx.fillStyle = "rgba(0,0,0,0.3)";
    ctx.fillRect(x + 4, y + 29, TILE - 8, 5);

    ctx.strokeStyle = "rgba(0,0,0,0.5)";
    ctx.strokeRect(x, y, TILE, TILE);

    if ((x + y) % 5 === 0) {
        ctx.strokeStyle = "rgba(8,7,7,0.5)";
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

// =====================================
// PORTRAITS
// =====================================

function drawAllPortraits() {
    portraits.forEach(item => {
        const x = item.x * TILE + 8;
        const y = item.y * TILE + 5;

        ctx.fillStyle = "#110d0b";
        ctx.fillRect(x - 2, y - 2, 24, 30);

        ctx.fillStyle = "#785637";
        ctx.fillRect(x, y, 20, 26);

        ctx.fillStyle = "#241c19";
        ctx.fillRect(x + 3, y + 3, 14, 20);

        const skin = [
            "#8d7562",
            "#a18a71",
            "#655c54"
        ][item.variant];

        ctx.fillStyle = skin;
        ctx.beginPath();
        ctx.ellipse(x + 10, y + 10, 5, 7, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#171313";
        ctx.beginPath();
        ctx.arc(x + 10, y + 7, 6, Math.PI, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#211a18";
        ctx.fillRect(x + 5, y + 16, 10, 6);

        ctx.fillStyle = "#c3a16b";
        ctx.fillRect(x + 1, y + 1, 2, 24);
        ctx.fillRect(x + 18, y + 1, 2, 24);
    });
}

// =====================================
// MIRRORS
// =====================================

function drawAllMirrors() {
    mirrors.forEach(item => {
        const x = item.x * TILE;
        const y = item.y * TILE;

        ctx.fillStyle = "#211811";
        ctx.fillRect(x + 8, y + 3, 24, 34);

        ctx.fillStyle = "#987348";
        ctx.fillRect(x + 10, y + 5, 20, 30);

        ctx.fillStyle = "#394044";
        ctx.fillRect(x + 12, y + 7, 16, 26);

        ctx.strokeStyle = "rgba(180,190,190,0.65)";
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.moveTo(x + 15, y + 10);
        ctx.lineTo(x + 22, y + 19);
        ctx.lineTo(x + 18, y + 25);
        ctx.stroke();

        ctx.fillStyle = "rgba(190,200,200,0.35)";
        ctx.fillRect(x + 14, y + 10, 3, 8);
    });
}

// =====================================
// CLOCKS
// =====================================

function drawAllClocks() {
    clocks.forEach(item => {
        const x = item.x * TILE + 20;
        const y = item.y * TILE + 20;

        ctx.fillStyle = "#17100b";
        ctx.beginPath();
        ctx.arc(x, y, 13, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#9c7948";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, 11, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = "#cbb88e";
        ctx.beginPath();
        ctx.arc(x, y, 8, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#302319";
        ctx.lineWidth = 1.5;

        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y - 5);
        ctx.moveTo(x, y);
        ctx.lineTo(x + 4, y + 2);
        ctx.stroke();
    });
}

// =====================================
// CHAINS
// =====================================

function drawAllChains() {
    chains.forEach(item => {
        const x = item.x * TILE + 20;
        const y = item.y * TILE;

        ctx.strokeStyle = "#554d43";
        ctx.lineWidth = 2;

        for (let i = 0; i < 5; i++) {
            ctx.beginPath();
            ctx.ellipse(
                x + (i % 2 ? 1 : -1),
                y + 5 + i * 6,
                2.5, 4, 0,
                0, Math.PI * 2
            );
            ctx.stroke();
        }
    });
}

// =====================================
// RUGS
// =====================================

function drawAllRugs() {
    rugs.forEach(item => {
        const x = item.x * TILE;
        const y = item.y * TILE;
        const w = item.w * TILE;
        const h = item.h * TILE;

        ctx.fillStyle = "#3c1719";
        ctx.fillRect(x, y, w, h);

        ctx.strokeStyle = "#8c6344";
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);

        ctx.strokeStyle = "#6d4531";
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.moveTo(x + 8, y + h / 2);
        ctx.lineTo(x + w - 8, y + h / 2);
        ctx.moveTo(x + w / 2, y + 7);
        ctx.lineTo(x + w / 2, y + h - 7);
        ctx.stroke();
    });
}

// =====================================
// FURNITURE
// =====================================

function drawAllFurniture() {
    furniture.forEach(item => {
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
    });
}

// =====================================
// CHAIRS
// =====================================

function drawAllChairs() {
    chairs.forEach(item => {
        const x = item.x * TILE + 20;
        const y = item.y * TILE + 20;

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(item.angle);

        ctx.fillStyle = "#382317";
        ctx.fillRect(-9, -8, 18, 15);

        ctx.fillStyle = "#68432a";
        ctx.fillRect(-10, -12, 20, 5);

        ctx.strokeStyle = "#1b100b";
        ctx.lineWidth = 3;

        ctx.beginPath();
        ctx.moveTo(-8, 6);
        ctx.lineTo(-11, 13);
        ctx.moveTo(8, 6);
        ctx.lineTo(11, 13);
        ctx.moveTo(-8, -7);
        ctx.lineTo(-10, -15);
        ctx.stroke();

        ctx.restore();
    });
}

// =====================================
// CHESTS
// =====================================

function drawAllChests() {
    chests.forEach(item => {
        const x = item.x * TILE;
        const y = item.y * TILE;

        ctx.fillStyle = "#24160e";
        ctx.fillRect(x + 5, y + 13, 30, 20);

        ctx.fillStyle = "#694327";
        ctx.fillRect(x + 6, y + 9, 28, 14);

        ctx.fillStyle = "#3d2618";
        ctx.fillRect(x + 6, y + 19, 28, 13);

        ctx.fillStyle = "#a17b46";
        ctx.fillRect(x + 18, y + 13, 4, 9);

        ctx.strokeStyle = "#b08a50";
        ctx.strokeRect(x + 6, y + 9, 28, 23);
    });
}

// =====================================
// DEBRIS
// =====================================

function drawAllDebris() {
    debris.forEach(item => {
        const x = item.x * TILE;
        const y = item.y * TILE;

        ctx.fillStyle = "#5a5148";

        ctx.beginPath();
        ctx.moveTo(x + 8, y + 27);
        ctx.lineTo(x + 14, y + 17);
        ctx.lineTo(x + 20, y + 28);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#777064";
        ctx.beginPath();
        ctx.moveTo(x + 23, y + 24);
        ctx.lineTo(x + 30, y + 19);
        ctx.lineTo(x + 33, y + 29);
        ctx.closePath();
        ctx.fill();
    });
}

// =====================================
// COBWEBS
// =====================================

function drawAllCobwebs() {
    cobwebs.forEach(web => {
        const x = web.x * TILE;
        const y = web.y * TILE;

        ctx.strokeStyle = "rgba(190,180,160,0.28)";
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
    });
}

// =====================================
// CURTAINS AND SYMBOLS
// =====================================

function drawAllCurtains() {
    ctx.fillStyle = "#321b1d";
    ctx.fillRect(0, 5 * TILE, 7, 30);
    ctx.fillRect(19 * TILE + 33, 3 * TILE, 7, 30);

    ctx.fillStyle = "#65403b";
    ctx.fillRect(2, 5 * TILE, 3, 25);
    ctx.fillRect(19 * TILE + 35, 3 * TILE, 3, 25);
}

function drawAllSymbols() {
    function symbol(x, y) {
        ctx.save();
        ctx.translate(x, y);

        ctx.strokeStyle = "rgba(115,75,48,0.75)";
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.moveTo(-7, -7);
        ctx.lineTo(7, 7);
        ctx.moveTo(7, -7);
        ctx.lineTo(-7, 7);
        ctx.moveTo(0, -14);
        ctx.lineTo(0, 14);
        ctx.stroke();

        ctx.restore();
    }

    symbol(6 * TILE + 20, 9 * TILE + 20);
    symbol(16 * TILE + 20, 1 * TILE + 20);
}

function drawChandelier() {
    const x = 10 * TILE + 20;
    const y = 10 * TILE + 20;

    ctx.strokeStyle = "#594832";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(x, y - 18);
    ctx.lineTo(x, y - 8);
    ctx.stroke();

    ctx.fillStyle = "#4a3724";
    ctx.fillRect(x - 13, y - 7, 26, 4);

    ctx.strokeStyle = "#9b7545";
    ctx.beginPath();
    ctx.moveTo(x - 10, y - 5);
    ctx.lineTo(x - 17, y + 6);
    ctx.moveTo(x + 10, y - 5);
    ctx.lineTo(x + 17, y + 6);
    ctx.stroke();
}

function drawAllDecorations() {
    drawAllRugs();
    drawAllDebris();
    drawAllFurniture();
    drawAllChairs();
    drawAllChests();
    drawAllPortraits();
    drawAllMirrors();
    drawAllClocks();
    drawAllChains();
    drawAllCurtains();
    drawAllSymbols();
    drawChandelier();
    drawAllCobwebs();
}

// =====================================
// EXIT
// =====================================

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

// =====================================
// PAGES
// =====================================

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

            playPageSound();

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

// =====================================
// PATHFINDING
// =====================================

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
        [0, -1],
        [0, 1],
        [-1, 0],
        [1, 0]
    ];

    while (queue.length > 0) {
        const current = queue.shift();

        if (
            current.x === target.x &&
            current.y === target.y
        ) {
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
            ) {
                continue;
            }

            const nextKey = key(nx, ny);

            if (visited.has(nextKey)) continue;

            visited.add(nextKey);
            previous.set(nextKey, key(current.x, current.y));

            queue.push({ x: nx, y: ny });
        }
    }

    return [];
}

// =====================================
// MONSTER
// =====================================

function updateMonster(dt) {
    if (!monster.active) return;

    monster.pathTimer -= dt;

    if (monster.pathTimer <= 0) {
        monster.path = findPath(
            monster.x,
            monster.y,
            player.x,
            player.y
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

    if (
        Math.hypot(
            player.x - monster.x,
            player.y - monster.y
        ) < 27
    ) {
        endGame(false);
    }
}

// =====================================
// DARK CASTLE + PURE WHITE PLAYER LIGHT
// =====================================

function drawDarkness() {
    ctx.save();

    const radius = monster.active ? 155 : 190;

    // ظلام متدرج حول اللاعب
    const darkness = ctx.createRadialGradient(
        player.x, player.y, 15,
        player.x, player.y, radius
    );

    darkness.addColorStop(0, "rgba(0,0,0,0.04)");
    darkness.addColorStop(0.25, "rgba(0,0,0,0.12)");
    darkness.addColorStop(0.50, "rgba(0,0,0,0.38)");
    darkness.addColorStop(0.75, "rgba(0,0,0,0.72)");
    darkness.addColorStop(1, "rgba(0,0,0,0.96)");

    ctx.fillStyle = darkness;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // إضاءة بيضاء ناعمة حول اللاعب
    const whiteLight = ctx.createRadialGradient(
        player.x, player.y, 5,
        player.x, player.y, radius * 0.78
    );

    whiteLight.addColorStop(0, "rgba(255,255,255,0.13)");
    whiteLight.addColorStop(0.35, "rgba(255,255,255,0.09)");
    whiteLight.addColorStop(0.70, "rgba(255,255,255,0.035)");
    whiteLight.addColorStop(1, "rgba(255,255,255,0)");

    ctx.fillStyle = whiteLight;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.restore();
}

// =====================================
// MONSTER WARNING
// =====================================

function drawMonsterWarning() {
    if (!monster.active) return;

    const distance = Math.hypot(
        player.x - monster.x,
        player.y - monster.y
    );

    if (distance > 220) return;

    const intensity = Math.max(
        0,
        1 - distance / 220
    );

    const pulse =
        0.025 + Math.sin(animationTime * 5) * 0.012;

    ctx.fillStyle =
        `rgba(115,0,0,${intensity * pulse})`;

    ctx.fillRect(0, 0, WIDTH, HEIGHT);
}

// =====================================
// VIGNETTE
// =====================================

function drawVignette() {
    const gradient = ctx.createRadialGradient(
        WIDTH / 2,
        HEIGHT / 2,
        120,
        WIDTH / 2,
        HEIGHT / 2,
        490
    );

    gradient.addColorStop(0, "rgba(0,0,0,0)");
    gradient.addColorStop(1, "rgba(0,0,0,0.42)");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
}

// =====================================
// WIN / LOSE
// =====================================

function endGame(won) {
    if (gameEnded) return;

    gameEnded = true;
    gameRunning = false;

    playEndSound(won);

    if (menu) {
        menu.classList.remove("hidden");
    }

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

    if (
        Math.hypot(
            player.x - exitX,
            player.y - exitY
        ) < 24
    ) {
        endGame(true);
    }
}

// =====================================
// DRAW GAME
// =====================================

function drawGame() {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    drawMap();
    drawAllDecorations();

    drawExit();
    drawPages();

    // Dark castle with soft pure-white player light
    drawDarkness();

    // Characters
    if (monster.active) {
        drawMonster();
    }

    drawPlayer();

    // Final atmosphere
    drawMonsterWarning();
    drawVignette();
}

// =====================================
// UPDATE
// =====================================

function update(dt) {
    if (!gameRunning || gameEnded) return;

    animationTime += dt;

    updatePlayer(dt);
    checkPages();
    updateMonster(dt);
    updateAudio(dt);
    checkExit();
}

// =====================================
// GAME LOOP
// =====================================

function gameLoop(timestamp) {
    const dt = Math.min(
        (timestamp - lastTime) / 1000 || 0,
        0.05
    );

    lastTime = timestamp;

    // Nothing is drawn behind the start menu
    if (gameRunning && !gameEnded) {
        update(dt);
        drawGame();
    }

    requestAnimationFrame(gameLoop);
}

// =====================================
// RESET GAME
// =====================================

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

    pages.forEach(page => {
        page.found = false;
    });

    collectedPages = 0;
    animationTime = 0;
    footstepTimer = 0;
    monsterSoundTimer = 0;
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

    drawGame();
}

// =====================================
// START MENU
// =====================================

if (menuTitle) {
    menuTitle.textContent = "THE WHISPERING HALL";
}

if (menuText) {
    menuText.textContent =
        "Three pages are hidden in this abandoned hall. Find them... and escape.";
}

if (startButton) {
    startButton.textContent = "START GAME";

    startButton.addEventListener("click", () => {
        initAudio();
        resetGame();
    });
}

// Keep the game world invisible in the menu
ctx.clearRect(0, 0, WIDTH, HEIGHT);

requestAnimationFrame(gameLoop);
