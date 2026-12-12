// ======================================================
// THE WHISPERING HALL
// FIVE CHAPTERS - COMPLETE GAME
// ======================================================

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const menu = document.getElementById("menu");
const menuTitle = document.getElementById("menuTitle");
const menuText = document.getElementById("menuText");
const startButton = document.getElementById("startButton");
const pagesLabel = document.getElementById("pages");
const statusLabel = document.getElementById("status");
const chapterLabel = document.getElementById("chapterLabel");

const WIDTH = 800;
const HEIGHT = 520;
const TILE = 40;
const COLS = 20;
const ROWS = 13;

canvas.width = WIDTH;
canvas.height = HEIGHT;

// ======================================================
// CHAPTERS
// ======================================================

const stageNames = [
    "THE ABANDONED MANSION",
    "THE CURSED LIBRARY",
    "THE SILENT HOSPITAL",
    "THE FORGOTTEN STATION",
    "THE HEART OF DARKNESS"
];

const stageDescriptions = [
    "Find three lost pages and escape the abandoned mansion.",
    "Find five pages, collect the key and activate the three symbols.",
    "Explore the silent hospital. Find the key and solve its mystery.",
    "The forgotten station is changing. Find a way out.",
    "The final place. Discover the truth and escape the darkness."
];

const stageMonsterSpeeds = [47, 58, 68, 79, 91];

const stageOneMap = [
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

function createStageMap(stage) {
    if (stage === 1) return stageOneMap;

    const grid = [];

    for (let y = 0; y < ROWS; y++) {
        const row = [];

        for (let x = 0; x < COLS; x++) {
            row.push(
                x === 0 || y === 0 ||
                x === COLS - 1 || y === ROWS - 1
                    ? "#"
                    : "."
            );
        }

        grid.push(row);
    }

    function wall(x, y) {
        if (
            x > 0 && x < COLS - 1 &&
            y > 0 && y < ROWS - 1
        ) {
            grid[y][x] = "#";
        }
    }

    if (stage === 2) {
        for (let x = 3; x < 17; x++) {
            if (x !== 6 && x !== 13) wall(x, 3);
            if (x !== 4 && x !== 10 && x !== 15) wall(x, 7);
        }

        for (let y = 3; y < 10; y++) {
            if (y !== 5 && y !== 9) wall(9, y);
        }

        for (let x = 2; x < 18; x += 4) {
            wall(x, 10);
        }
    }

    if (stage === 3) {
        for (let x = 2; x < 18; x++) {
            if (x !== 5 && x !== 14) wall(x, 4);
            if (x !== 3 && x !== 11 && x !== 16) wall(x, 8);
        }

        for (let y = 2; y < 11; y++) {
            if (y !== 6) wall(7, y);
            if (y !== 3 && y !== 9) wall(14, y);
        }
    }

    if (stage === 4) {
        for (let x = 2; x < 18; x++) {
            if (x !== 4 && x !== 9 && x !== 15) wall(x, 3);
            if (x !== 6 && x !== 12 && x !== 17) wall(x, 7);
        }

        for (let y = 2; y < 11; y++) {
            if (y !== 5 && y !== 9) wall(5, y);
            if (y !== 4 && y !== 8) wall(11, y);
            if (y !== 6) wall(16, y);
        }
    }

    if (stage === 5) {
        for (let x = 2; x < 18; x++) {
            if (x !== 3 && x !== 10 && x !== 16) wall(x, 3);
            if (x !== 5 && x !== 13 && x !== 17) wall(x, 6);
            if (x !== 2 && x !== 9 && x !== 15) wall(x, 9);
        }

        for (let y = 2; y < 11; y++) {
            if (y !== 5 && y !== 8) wall(6, y);
            if (y !== 4 && y !== 10) wall(13, y);
        }
    }

    grid[1][1] = "P";
    grid[9][18] = "E";

    return grid.map(row => row.join(""));
}

const stages = [
    {
        map: stageOneMap,
        pages: [[3, 3], [14, 5], [2, 9]],
        key: null,
        symbols: [],
        traps: [
            { x: 10, y: 5, type: "floor" }
        ],
        monsterSpawn: [17, 11]
    },
    {
        map: createStageMap(2),
        pages: [[3, 2], [15, 2], [4, 5], [12, 8], [16, 10]],
        key: [10, 11],
        symbols: [[4, 4], [10, 5], [16, 8]],
        traps: [
            { x: 7, y: 2, type: "magic" },
            { x: 12, y: 6, type: "floor" },
            { x: 4, y: 9, type: "spikes" }
        ],
        monsterSpawn: [17, 11]
    },
    {
        map: createStageMap(3),
        pages: [[3, 2], [10, 2], [16, 2], [3, 6], [10, 10]],
        key: [16, 10],
        symbols: [[4, 3], [10, 6], [16, 9]],
        traps: [
            { x: 4, y: 5, type: "ceiling" },
            { x: 10, y: 7, type: "spikes" },
            { x: 16, y: 5, type: "floor" }
        ],
        monsterSpawn: [17, 11]
    },
    {
        map: createStageMap(4),
        pages: [[2, 2], [8, 2], [14, 2], [3, 5], [9, 8], [17, 10]],
        key: [10, 10],
        symbols: [[3, 4], [9, 5], [16, 8]],
        traps: [
            { x: 3, y: 6, type: "floor" },
            { x: 8, y: 5, type: "spikes" },
            { x: 14, y: 5, type: "ceiling" },
            { x: 16, y: 10, type: "magic" }
        ],
        monsterSpawn: [17, 11]
    },
    {
        map: createStageMap(5),
        pages: [[2, 2], [8, 2], [15, 2], [3, 5], [10, 5], [16, 8], [8, 10]],
        key: [10, 10],
        symbols: [[3, 4], [10, 7], [16, 10]],
        traps: [
            { x: 3, y: 7, type: "spikes" },
            { x: 8, y: 4, type: "ceiling" },
            { x: 14, y: 5, type: "floor" },
            { x: 16, y: 7, type: "magic" },
            { x: 10, y: 9, type: "spikes" }
        ],
        monsterSpawn: [17, 11]
    }
];

// ======================================================
// GAME STATE
// ======================================================

let currentStage = 0;
let currentMap = stages[0].map;

let pages = [];
let traps = [];
let symbols = [];

let collectedPages = 0;
let keyCollected = false;
let symbolProgress = 0;

let gameRunning = false;
let gameEnded = false;
let gamePaused = false;
let transitionPending = false;

let lastTime = 0;
let animationTime = 0;

let trapCooldown = 0;
let trapFlash = 0;
let slowTimer = 0;

let interactionWasDown = false;

// ======================================================
// PLAYER AND MONSTER
// ======================================================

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

const directions = {
    down: 0,
    left: 1,
    right: 2,
    up: 3
};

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

// ======================================================
// SPRITES
// ======================================================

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

                const data = tctx.getImageData(
                    0, 0, fw, fh
                ).data;

                let minX = fw;
                let minY = fh;
                let maxX = -1;
                let maxY = -1;

                for (let y = 0; y < fh; y++) {
                    for (let x = 0; x < fw; x++) {
                        if (data[(y * fw + x) * 4 + 3] > 20) {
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
        for (let i = 0; i < 16; i++) {
            bounds.push({
                x: 0,
                y: 0,
                w: fw,
                h: fh
            });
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

// ======================================================
// AUDIO SYSTEM
// ======================================================

let audioContext = null;
let masterVolume = null;
let audioReady = false;

let savedVolume = 0.8;
let soundMuted = false;

let footstepTimer = 0;
let monsterSoundTimer = 0;
let wasMonsterActive = false;

function initAudio() {
    const AudioClass =
        window.AudioContext || window.webkitAudioContext;

    if (!AudioClass) return;

    if (!audioContext) {
        audioContext = new AudioClass();

        masterVolume = audioContext.createGain();
        masterVolume.gain.value = soundMuted ? 0 : savedVolume;
        masterVolume.connect(audioContext.destination);

        const lowOsc = audioContext.createOscillator();
        const lowGain = audioContext.createGain();

        lowOsc.type = "sine";
        lowOsc.frequency.value = 48;
        lowGain.gain.value = 0.09;

        lowOsc.connect(lowGain);
        lowGain.connect(masterVolume);
        lowOsc.start();

        const highOsc = audioContext.createOscillator();
        const highGain = audioContext.createGain();

        highOsc.type = "triangle";
        highOsc.frequency.value = 72;
        highGain.gain.value = 0.035;

        highOsc.connect(highGain);
        highGain.connect(masterVolume);
        highOsc.start();
    }

    if (audioContext.state === "suspended") {
        audioContext.resume();
    }

    audioReady = true;
    applyVolume();
}

function applyVolume() {
    if (!masterVolume) return;

    masterVolume.gain.setTargetAtTime(
        soundMuted ? 0 : savedVolume,
        audioContext.currentTime,
        0.04
    );
}

function playTone(
    frequency,
    duration = 0.25,
    volume = 0.12,
    type = "sine"
) {
    if (
        !audioReady ||
        !audioContext ||
        !masterVolume ||
        soundMuted
    ) return;

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const now = audioContext.currentTime;

    oscillator.type = type;

    oscillator.frequency.setValueAtTime(
        frequency,
        now
    );

    oscillator.frequency.exponentialRampToValueAtTime(
        Math.max(25, frequency * 0.55),
        now + duration
    );

    gain.gain.setValueAtTime(0.0001, now);

    gain.gain.exponentialRampToValueAtTime(
        volume,
        now + 0.025
    );

    gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + duration
    );

    oscillator.connect(gain);
    gain.connect(masterVolume);

    oscillator.start(now);
    oscillator.stop(now + duration + 0.03);
}

function playPageSound() {
    playTone(620, 0.18, 0.12);

    setTimeout(() => {
        playTone(880, 0.28, 0.09);
    }, 100);
}

function playMonsterSound() {
    playTone(43, 0.8, 0.16, "sawtooth");

    setTimeout(() => {
        playTone(58, 0.65, 0.11, "triangle");
    }, 180);
}

function playFootstep() {
    playTone(
        80 + Math.random() * 15,
        0.07,
        0.035,
        "triangle"
    );
}

function playTrapSound() {
    playTone(105, 0.35, 0.14, "square");
}

function playEndSound(won) {
    if (won) {
        playTone(440, 0.35, 0.1);

        setTimeout(() => {
            playTone(660, 0.55, 0.09);
        }, 220);
    } else {
        playTone(90, 0.9, 0.18, "sawtooth");

        setTimeout(() => {
            playTone(48, 1, 0.15);
        }, 260);
    }
}

function updateAudio(dt) {
    if (!audioReady) return;

    if (player.moving) {
        footstepTimer -= dt;

        if (footstepTimer <= 0) {
            playFootstep();
            footstepTimer = 0.34;
        }
    } else {
        footstepTimer = 0;
    }

    if (monster.active && !wasMonsterActive) {
        playMonsterSound();
    }

    wasMonsterActive = monster.active;

    if (monster.active) {
        monsterSoundTimer -= dt;

        if (monsterSoundTimer <= 0) {
            playTone(42, 0.55, 0.05, "sawtooth");

            monsterSoundTimer = Math.max(
                2.8,
                5.5 - currentStage * 0.5
            );
        }
    }
}

// ======================================================
// INPUT
// ======================================================

const keys = {};

window.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();

    if (
        [
            "arrowup",
            "arrowdown",
            "arrowleft",
            "arrowright",
            " "
        ].includes(key)
    ) {
        event.preventDefault();
    }

    keys[key] = true;

    if (key === "escape") {
        if (settingsOverlay.classList.contains("visible")) {
            closeSettings();
        } else if (gamePaused) {
            resumeGame();
        } else {
            pauseGame();
        }
    }
});

window.addEventListener("keyup", event => {
    keys[event.key.toLowerCase()] = false;
});

window.addEventListener("blur", () => {
    for (const key in keys) {
        keys[key] = false;
    }
});

function interactPressed() {
    const down = keys["e"] || keys["enter"];
    const pressed = down && !interactionWasDown;

    interactionWasDown = down;

    return pressed;
}

// ======================================================
// COLLISION
// ======================================================

function isWallAtPixel(x, y) {
    const col = Math.floor(x / TILE);
    const row = Math.floor(y / TILE);

    if (
        row < 0 || row >= ROWS ||
        col < 0 || col >= COLS
    ) {
        return true;
    }

    return currentMap[row][col] === "#";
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

// ======================================================
// PLAYER MOVEMENT
// ======================================================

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

    const speed =
        player.speed * (slowTimer > 0 ? 0.48 : 1);

    const mx = dx * speed * dt;
    const my = dy * speed * dt;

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

// ======================================================
// SPRITE DRAWING
// ======================================================

function drawAlignedSprite(
    image,
    fw,
    fh,
    bounds,
    row,
    frame,
    x,
    y,
    width,
    height
) {
    if (!image.complete || !image.naturalWidth) return;

    const index = row * 4 + frame;

    const b = bounds[index] || {
        x: 0,
        y: 0,
        w: fw,
        h: fh
    };

    const maxW = Math.max(
        1,
        ...bounds.map(v => v.w)
    );

    const maxH = Math.max(
        1,
        ...bounds.map(v => v.h)
    );

    const scale = Math.min(
        width / maxW,
        height / maxH
    );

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
    if (
        playerSprite.complete &&
        playerSprite.naturalWidth &&
        playerFrameWidth
    ) {
        drawAlignedSprite(
            playerSprite,
            playerFrameWidth,
            playerFrameHeight,
            playerFrameBounds,
            directions[player.direction],
            player.frame,
            player.x,
            player.y + 8,
            50,
            60
        );
    } else {
        ctx.fillStyle = "#eee9df";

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
}

function drawMonster() {
    if (
        monsterSprite.complete &&
        monsterSprite.naturalWidth &&
        monsterFrameWidth
    ) {
        drawAlignedSprite(
            monsterSprite,
            monsterFrameWidth,
            monsterFrameHeight,
            monsterFrameBounds,
            directions[monster.direction],
            monster.frame,
            monster.x,
            monster.y + 10,
            78,
            88
        );
    } else {
        ctx.fillStyle = "#4b1010";

        ctx.beginPath();
        ctx.arc(
            monster.x,
            monster.y,
            21,
            0,
            Math.PI * 2
        );
        ctx.fill();
    }
}

// ======================================================
// MAP DRAWING
// ======================================================

function drawFloor(x, y) {
    const palettes = [
        ["#292624", "#171513"],
        ["#24252a", "#131419"],
        ["#29282a", "#171519"],
        ["#29272b", "#151419"],
        ["#211b22", "#110e14"]
    ];

    const palette = palettes[currentStage];

    ctx.fillStyle = palette[0];
    ctx.fillRect(x, y, TILE, TILE);

    ctx.strokeStyle = "rgba(0,0,0,0.24)";
    ctx.strokeRect(x, y, TILE, TILE);

    ctx.fillStyle = "rgba(0,0,0,0.17)";
    ctx.fillRect(x + 7, y + 8, 2, 2);
    ctx.fillRect(x + 29, y + 27, 3, 2);

    if ((x * 7 + y * 13) % 9 === 0) {
        ctx.strokeStyle = palette[1];

        ctx.beginPath();
        ctx.moveTo(x + 8, y + 15);
        ctx.lineTo(x + 15, y + 21);
        ctx.lineTo(x + 12, y + 28);
        ctx.stroke();
    }
}

function drawWall(x, y) {
    const colors = [
        ["#171615", "#302b27"],
        ["#15151b", "#292832"],
        ["#191719", "#332d31"],
        ["#17171b", "#302f35"],
        ["#17121b", "#302437"]
    ];

    const c = colors[currentStage];

    ctx.fillStyle = c[0];
    ctx.fillRect(x, y, TILE, TILE);

    ctx.fillStyle = c[1];
    ctx.fillRect(x + 2, y + 2, TILE - 4, TILE - 4);

    ctx.fillStyle = "rgba(0,0,0,0.3)";
    ctx.fillRect(x + 4, y + 29, TILE - 8, 5);

    ctx.strokeStyle = "rgba(0,0,0,0.5)";
    ctx.strokeRect(x, y, TILE, TILE);
}

function drawMap() {
    for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLS; col++) {
            const x = col * TILE;
            const y = row * TILE;

            if (currentMap[row][col] === "#") {
                drawWall(x, y);
            } else {
                drawFloor(x, y);
            }
        }
    }
}

// ======================================================
// DECORATIONS
// ======================================================

function drawStageDecorations() {
    for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
            if (currentMap[y][x] === "#") continue;

            const px = x * TILE;
            const py = y * TILE;

            if (currentStage === 0 && y === 1 && x % 4 === 2) {
                ctx.fillStyle = "#725236";
                ctx.fillRect(px + 10, py + 5, 20, 27);

                ctx.fillStyle = "#211a18";
                ctx.fillRect(px + 13, py + 8, 14, 21);
            }

            if (
                currentStage === 1 &&
                (y === 2 || y === 10) &&
                x % 3 === 0
            ) {
                ctx.fillStyle = "#24160f";
                ctx.fillRect(px + 3, py + 3, 34, 34);

                ctx.fillStyle = "#68432d";
                ctx.fillRect(px + 5, py + 5, 30, 3);
                ctx.fillRect(px + 5, py + 17, 30, 3);
                ctx.fillRect(px + 5, py + 29, 30, 3);

                const colors = [
                    "#763b35",
                    "#8a704d",
                    "#425443",
                    "#55435e"
                ];

                for (let i = 0; i < 5; i++) {
                    ctx.fillStyle = colors[
                        (i + x) % colors.length
                    ];

                    ctx.fillRect(
                        px + 7 + i * 5,
                        py + 7,
                        4,
                        9
                    );

                    ctx.fillRect(
                        px + 7 + i * 5,
                        py + 20,
                        4,
                        8
                    );
                }
            }

            if (
                currentStage === 2 &&
                (x === 3 || x === 15) &&
                y % 3 === 1
            ) {
                ctx.fillStyle = "#343b3d";
                ctx.fillRect(px + 4, py + 10, 32, 21);

                ctx.fillStyle = "#a6aaa5";
                ctx.fillRect(px + 6, py + 12, 12, 8);

                ctx.fillStyle = "#59656a";
                ctx.fillRect(px + 5, py + 22, 30, 3);
            }

            if (
                currentStage === 3 &&
                y === 5 &&
                x % 5 === 2
            ) {
                ctx.fillStyle = "#30251e";
                ctx.fillRect(px + 3, py + 18, 34, 9);

                ctx.fillStyle = "#76513a";
                ctx.fillRect(px + 5, py + 15, 30, 5);
            }

            if (
                currentStage === 4 &&
                (x === 3 || x === 16) &&
                y % 3 === 1
            ) {
                ctx.fillStyle = "#332632";
                ctx.fillRect(px + 12, py + 3, 16, 34);

                ctx.fillStyle = "#76504b";
                ctx.fillRect(px + 9, py + 5, 22, 4);
                ctx.fillRect(px + 9, py + 31, 22, 4);
            }
        }
    }

    const candlePositions = [
        [2, 4],
        [17, 4],
        [8, 10],
        [11, 2]
    ];

    candlePositions.forEach(([x, y]) => {
        if (currentMap[y][x] === "#") return;

        const px = x * TILE;
        const py = y * TILE;

        ctx.fillStyle = "#4d3928";
        ctx.fillRect(px + 17, py + 20, 7, 12);

        ctx.fillStyle = "#e6d8a5";
        ctx.fillRect(px + 19, py + 14, 3, 7);

        if (graphicsQuality !== "low") {
            ctx.fillStyle = "rgba(255,220,150,0.65)";

            ctx.beginPath();
            ctx.arc(
                px + 20,
                py + 13,
                3,
                0,
                Math.PI * 2
            );
            ctx.fill();
        }
    });
}

// ======================================================
// PAGES
// ======================================================

function drawPages() {
    pages.forEach(page => {
        if (page.found) return;

        const x = page.x * TILE + 20;
        const y = page.y * TILE + 20;

        const wave = Math.sin(
            animationTime * 3 + page.x
        ) * 2;

        ctx.save();

        ctx.translate(x, y + wave);
        ctx.rotate(-0.12);

        if (graphicsQuality !== "low") {
            ctx.shadowColor = "#e5d6a0";
            ctx.shadowBlur = 10;
        }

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

        const px = page.x * TILE + 20;
        const py = page.y * TILE + 20;

        if (
            Math.hypot(
                player.x - px,
                player.y - py
            ) < 23
        ) {
            page.found = true;
            collectedPages++;

            playPageSound();
            updateHUD();

            if (!monster.active) {
                monster.active = true;
            }

            if (collectedPages === pages.length) {
                setStatus(
                    currentStage === 0
                        ? "THE EXIT IS NOW OPEN..."
                        : "THE KEY HAS APPEARED..."
                );
            } else {
                setStatus("YOU FOUND A LOST PAGE...");
            }
        }
    });
}

// ======================================================
// KEY
// ======================================================

function drawKey() {
    const data = stages[currentStage];

    if (
        !data.key ||
        keyCollected ||
        collectedPages < pages.length
    ) return;

    const x = data.key[0] * TILE + 20;
    const y = data.key[1] * TILE + 20;

    const wave = Math.sin(animationTime * 3) * 3;

    ctx.save();

    ctx.translate(x, y + wave);
    ctx.rotate(-0.25);

    if (graphicsQuality !== "low") {
        ctx.shadowColor = "#e7c76d";
        ctx.shadowBlur = 15;
    }

    ctx.strokeStyle = "#e5c36c";
    ctx.lineWidth = 4;

    ctx.beginPath();
    ctx.arc(-3, -3, 6, 0, Math.PI * 2);
    ctx.moveTo(3, 1);
    ctx.lineTo(13, 11);
    ctx.lineTo(9, 15);
    ctx.moveTo(8, 6);
    ctx.lineTo(4, 10);
    ctx.stroke();

    ctx.restore();

    if (
        Math.hypot(
            player.x - x,
            player.y - y
        ) < 25
    ) {
        keyCollected = true;

        playTone(720, 0.35, 0.12);

        setStatus(
            "YOU FOUND THE KEY. FIND THE THREE SYMBOLS."
        );
    }
}

// ======================================================
// SYMBOL PUZZLE
// ======================================================

function drawSymbols() {
    symbols.forEach(symbol => {
        const x = symbol.x * TILE + 20;
        const y = symbol.y * TILE + 20;

        const activated = symbol.activated;

        ctx.save();
        ctx.translate(x, y);

        if (graphicsQuality !== "low") {
            ctx.shadowColor = activated
                ? "#a9e5b1"
                : "#a53b43";

            ctx.shadowBlur = activated ? 15 : 5;
        }

        ctx.strokeStyle = activated
            ? "#a9e5b1"
            : "#a65358";

        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.arc(0, 0, 11, 0, Math.PI * 2);

        ctx.moveTo(-7, -7);
        ctx.lineTo(7, 7);

        ctx.moveTo(7, -7);
        ctx.lineTo(-7, 7);

        ctx.moveTo(0, -14);
        ctx.lineTo(0, 14);

        ctx.stroke();
        ctx.restore();

        if (activated) {
            ctx.fillStyle = "#b7e8b9";
            ctx.font = "12px monospace";
            ctx.fillText("✓", x + 12, y - 10);
        }
    });
}

function updateSymbols() {
    if (currentStage === 0 || !keyCollected) return;

    if (!interactPressed()) return;

    const next = symbols.find(
        symbol => !symbol.activated
    );

    if (!next) return;

    const x = next.x * TILE + 20;
    const y = next.y * TILE + 20;

    if (
        Math.hypot(
            player.x - x,
            player.y - y
        ) > 43
    ) {
        setStatus("GET CLOSER TO THE SYMBOL!");
        return;
    }

    next.activated = true;
    symbolProgress++;

    playTone(
        330 + symbolProgress * 110,
        0.35,
        0.12
    );

    setStatus(
        `SYMBOLS ACTIVATED: ${symbolProgress}/3`
    );

    if (symbolProgress === 3) {
        setStatus("THE EXIT SEAL HAS BEEN BROKEN!");
    }
}

// ======================================================
// TRAPS
// ======================================================

function drawTraps() {
    traps.forEach(trap => {
        const x = trap.x * TILE;
        const y = trap.y * TILE;

        const pulse =
            0.5 + Math.sin(
                animationTime * 4 + trap.x
            ) * 0.2;

        ctx.save();

        if (trap.type === "floor") {
            ctx.fillStyle =
                `rgba(130,35,35,${pulse})`;

            ctx.fillRect(
                x + 5,
                y + 5,
                30,
                30
            );

            ctx.strokeStyle = "#9a4940";
            ctx.strokeRect(
                x + 5,
                y + 5,
                30,
                30
            );

            ctx.fillStyle = "#d8b7a2";
            ctx.fillRect(
                x + 18,
                y + 10,
                4,
                20
            );
        }

        if (trap.type === "spikes") {
            ctx.fillStyle = "rgba(90,20,24,0.65)";
            ctx.fillRect(
                x + 3,
                y + 4,
                34,
                32
            );

            ctx.fillStyle = "#9a8e8c";

            for (let i = 0; i < 4; i++) {
                ctx.beginPath();

                ctx.moveTo(
                    x + 7 + i * 8,
                    y + 31
                );

                ctx.lineTo(
                    x + 11 + i * 8,
                    y + 10
                );

                ctx.lineTo(
                    x + 15 + i * 8,
                    y + 31
                );

                ctx.fill();
            }
        }

        if (trap.type === "magic") {
            ctx.strokeStyle =
                `rgba(170,65,100,${pulse})`;

            ctx.lineWidth = 2;

            ctx.beginPath();

            ctx.arc(
                x + 20,
                y + 20,
                13 + pulse * 3,
                0,
                Math.PI * 2
            );

            ctx.moveTo(x + 10, y + 10);
            ctx.lineTo(x + 30, y + 30);

            ctx.moveTo(x + 30, y + 10);
            ctx.lineTo(x + 10, y + 30);

            ctx.stroke();
        }

        if (trap.type === "ceiling") {
            ctx.fillStyle = "#4a3837";
            ctx.fillRect(
                x + 4,
                y + 3,
                32,
                8
            );

            ctx.fillStyle = "#9a7770";

            ctx.fillRect(x + 7, y + 11, 3, 5);
            ctx.fillRect(x + 18, y + 11, 3, 5);
            ctx.fillRect(x + 29, y + 11, 3, 5);
        }

        ctx.restore();
    });
}

function updateTraps(dt) {
    if (trapCooldown > 0) trapCooldown -= dt;
    if (trapFlash > 0) trapFlash -= dt;
    if (slowTimer > 0) slowTimer -= dt;

    if (trapCooldown > 0) return;

    for (const trap of traps) {
        const x = trap.x * TILE + 20;
        const y = trap.y * TILE + 20;

        if (
            Math.hypot(
                player.x - x,
                player.y - y
            ) < 19
        ) {
            trapCooldown = 1.8;
            slowTimer = 1.25;
            trapFlash = 0.35;

            playTrapSound();

            if (trap.type === "ceiling") {
                setStatus("A TRAP HAS BLOCKED YOUR WAY!");
            } else if (trap.type === "magic") {
                setStatus("A CURSED SYMBOL HAS SLOWED YOU!");
            } else if (trap.type === "spikes") {
                setStatus("DANGER! WATCH YOUR STEP!");
            } else {
                setStatus("YOU TRIGGERED A FLOOR TRAP!");
            }

            break;
        }
    }
}

// ======================================================
// EXIT
// ======================================================

function exitUnlocked() {
    if (currentStage === 0) {
        return collectedPages >= pages.length;
    }

    return (
        collectedPages >= pages.length &&
        keyCollected &&
        symbolProgress >= 3
    );
}

function drawExit() {
    const x = 18 * TILE;
    const y = 9 * TILE;

    const unlocked = exitUnlocked();

    ctx.fillStyle = unlocked
        ? "#28452d"
        : "#291b1a";

    ctx.fillRect(
        x + 5,
        y + 3,
        30,
        36
    );

    ctx.strokeStyle = unlocked
        ? "#8cc77d"
        : "#6a3430";

    ctx.lineWidth = 3;

    ctx.strokeRect(
        x + 5,
        y + 3,
        30,
        36
    );

    ctx.fillStyle = unlocked
        ? "#a7d78a"
        : "#9b4940";

    ctx.beginPath();

    ctx.arc(
        x + 28,
        y + 21,
        2,
        0,
        Math.PI * 2
    );

    ctx.fill();

    if (unlocked) {
        if (graphicsQuality !== "low") {
            ctx.shadowColor = "#9be58c";
            ctx.shadowBlur = 15;
        }

        ctx.strokeStyle = "#b6e9a5";

        ctx.strokeRect(
            x + 8,
            y + 6,
            24,
            30
        );

        ctx.shadowBlur = 0;
    }
}

function checkExit() {
    if (!exitUnlocked()) return;

    const x = 18 * TILE + 20;
    const y = 9 * TILE + 20;

    if (
        Math.hypot(
            player.x - x,
            player.y - y
        ) < 24
    ) {
        completeStage();
    }
}

// ======================================================
// PATHFINDING
// ======================================================

function findPath(
    startX,
    startY,
    targetX,
    targetY
) {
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

    const dirs = [
        [0, -1],
        [0, 1],
        [-1, 0],
        [1, 0]
    ];

    while (queue.length) {
        const current = queue.shift();

        if (
            current.x === target.x &&
            current.y === target.y
        ) {
            const path = [];

            let currentKey = key(
                target.x,
                target.y
            );

            while (
                currentKey !== key(
                    start.x,
                    start.y
                )
            ) {
                const [x, y] = currentKey
                    .split(",")
                    .map(Number);

                path.unshift({
                    x: x * TILE + 20,
                    y: y * TILE + 20
                });

                currentKey = previous.get(currentKey);

                if (!currentKey) break;
            }

            return path;
        }

        for (const [dx, dy] of dirs) {
            const nx = current.x + dx;
            const ny = current.y + dy;

            if (
                nx < 0 || nx >= COLS ||
                ny < 0 || ny >= ROWS ||
                currentMap[ny][nx] === "#"
            ) {
                continue;
            }

            const nextKey = key(nx, ny);

            if (visited.has(nextKey)) continue;

            visited.add(nextKey);

            previous.set(
                nextKey,
                key(current.x, current.y)
            );

            queue.push({
                x: nx,
                y: ny
            });
        }
    }

    return [];
}

// ======================================================
// MONSTER AI
// ======================================================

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

        monster.pathTimer = Math.max(
            0.12,
            0.35 - currentStage * 0.045
        );
    }

    if (monster.path.length) {
        const target = monster.path[0];

        const dx = target.x - monster.x;
        const dy = target.y - monster.y;

        const distance = Math.hypot(dx, dy);

        if (distance < 5) {
            monster.path.shift();
        } else {
            const vx = dx / distance;
            const vy = dy / distance;

            if (Math.abs(vx) > Math.abs(vy)) {
                monster.direction =
                    vx < 0 ? "left" : "right";
            } else {
                monster.direction =
                    vy < 0 ? "up" : "down";
            }

            const chaseSpeed =
                monster.speed +
                (distance < 150 ? 5 : 0);

            monster.x += vx * chaseSpeed * dt;
            monster.y += vy * chaseSpeed * dt;
        }
    }

    monster.animationTimer += dt;

    if (monster.animationTimer >= 0.13) {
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

// ======================================================
// LIGHTING
// ======================================================

let graphicsQuality = "high";

function drawDarkness() {
    let radius = monster.active ? 155 : 190;

    if (graphicsQuality === "medium") {
        radius -= 12;
    }

    if (graphicsQuality === "low") {
        radius -= 35;
    }

    if (currentStage >= 2 && graphicsQuality === "high") {
        radius += Math.sin(
            animationTime * (8 + currentStage)
        ) * 5;
    }

    ctx.save();

    const darkness = ctx.createRadialGradient(
        player.x,
        player.y,
        15,
        player.x,
        player.y,
        radius
    );

    darkness.addColorStop(
        0,
        "rgba(0,0,0,0.04)"
    );

    darkness.addColorStop(
        0.25,
        "rgba(0,0,0,0.12)"
    );

    darkness.addColorStop(
        0.50,
        "rgba(0,0,0,0.38)"
    );

    darkness.addColorStop(
        0.75,
        "rgba(0,0,0,0.72)"
    );

    darkness.addColorStop(
        1,
        graphicsQuality === "low"
            ? "rgba(0,0,0,0.91)"
            : "rgba(0,0,0,0.96)"
    );

    ctx.fillStyle = darkness;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    const whiteLight = ctx.createRadialGradient(
        player.x,
        player.y,
        5,
        player.x,
        player.y,
        radius * 0.78
    );

    whiteLight.addColorStop(
        0,
        "rgba(255,255,255,0.17)"
    );

    whiteLight.addColorStop(
        0.35,
        "rgba(255,255,255,0.10)"
    );

    whiteLight.addColorStop(
        0.70,
        "rgba(255,255,255,0.035)"
    );

    whiteLight.addColorStop(
        1,
        "rgba(255,255,255,0)"
    );

    ctx.fillStyle = whiteLight;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.restore();
}

function drawMonsterWarning() {
    if (!monster.active) return;

    const distance = Math.hypot(
        player.x - monster.x,
        player.y - monster.y
    );

    if (distance > 250) return;

    const intensity = Math.max(
        0,
        1 - distance / 250
    );

    const pulse =
        0.025 + Math.sin(animationTime * 5) * 0.012;

    ctx.fillStyle =
        `rgba(115,0,0,${intensity * pulse})`;

    ctx.fillRect(0, 0, WIDTH, HEIGHT);
}

function drawVignette() {
    if (graphicsQuality === "low") return;

    const gradient = ctx.createRadialGradient(
        WIDTH / 2,
        HEIGHT / 2,
        120,
        WIDTH / 2,
        HEIGHT / 2,
        490
    );

    gradient.addColorStop(
        0,
        "rgba(0,0,0,0)"
    );

    gradient.addColorStop(
        1,
        "rgba(0,0,0,0.42)"
    );

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
}

function drawTrapFlash() {
    if (trapFlash <= 0) return;

    ctx.fillStyle =
        `rgba(150,15,20,${trapFlash * 0.35})`;

    ctx.fillRect(0, 0, WIDTH, HEIGHT);
}

// ======================================================
// HUD
// ======================================================

function setStatus(message) {
    if (statusLabel) {
        statusLabel.textContent = message;
    }
}

function updateHUD() {
    if (pagesLabel) {
        pagesLabel.textContent =
            `PAGES ${collectedPages} / ${pages.length}`;
    }

    if (chapterLabel) {
        chapterLabel.textContent =
            `CHAPTER 0${currentStage + 1} — ${stageNames[currentStage]}`;
    }
}

// ======================================================
// STAGE SETUP
// ======================================================

function makeTileWalkable(x, y) {
    if (
        x <= 0 || x >= COLS - 1 ||
        y <= 0 || y >= ROWS - 1
    ) {
        return;
    }

    const rows = currentMap.map(row => row.split(""));
    rows[y][x] = ".";
    currentMap = rows.map(row => row.join(""));
}

function setupStage() {
    const data = stages[currentStage];

    currentMap = data.map;

    // Ensure important objects never appear inside walls.
    const importantTiles = [
        ...data.pages,
        ...(data.key ? [data.key] : []),
        ...data.symbols,
        ...data.traps.map(t => [t.x, t.y]),
        data.monsterSpawn,
        [18, 9],
        [1, 1]
    ];

    importantTiles.forEach(([x, y]) => {
        makeTileWalkable(x, y);
    });

    pages = data.pages.map(([x, y]) => ({
        x,
        y,
        found: false
    }));

    traps = data.traps.map(trap => ({
        ...trap
    }));

    symbols = data.symbols.map(([x, y]) => ({
        x,
        y,
        activated: false
    }));

    collectedPages = 0;
    keyCollected = false;
    symbolProgress = 0;

    monster.x =
        data.monsterSpawn[0] * TILE + 20;

    monster.y =
        data.monsterSpawn[1] * TILE + 20;

    monster.speed = stageMonsterSpeeds[currentStage];

    monster.direction = "down";
    monster.frame = 0;
    monster.animationTimer = 0;
    monster.active = false;
    monster.path = [];
    monster.pathTimer = 0;

    player.x = 60;
    player.y = 60;
    player.direction = "down";
    player.frame = 0;
    player.animationTimer = 0;
    player.moving = false;

    trapCooldown = 0;
    trapFlash = 0;
    slowTimer = 0;

    updateHUD();

    setStatus(
        currentStage === 0
            ? "FIND THE LOST PAGES"
            : "FIND THE PAGES. THEN FIND THE KEY."
    );
}

// ======================================================
// STAGE TRANSITIONS
// ======================================================

function completeStage() {
    if (gameEnded) return;

    gameEnded = true;
    gameRunning = false;
    gamePaused = false;

    pauseButton.style.display = "none";

    playEndSound(true);

    menu.classList.remove("hidden");

    if (currentStage < 4) {
        transitionPending = true;

        menuTitle.textContent =
            `STAGE ${currentStage + 1} COMPLETED`;

        menuText.textContent =
            `You escaped ${stageNames[currentStage]}. But the next place is waiting for you...`;

        startButton.textContent =
            `ENTER STAGE ${currentStage + 2}`;
    } else {
        transitionPending = false;

        menuTitle.textContent = "THE END";

        menuText.textContent =
            "You escaped the Heart of Darkness. The whispers have finally stopped... for now.";

        startButton.textContent = "PLAY AGAIN";
    }
}

function endGame(won) {
    if (gameEnded) return;

    gameEnded = true;
    gameRunning = false;
    gamePaused = false;

    pauseButton.style.display = "none";

    playEndSound(won);

    menu.classList.remove("hidden");

    menuTitle.textContent =
        won ? "YOU ESCAPED" : "IT FOUND YOU";

    menuText.textContent = won
        ? "You escaped this place."
        : "The darkness has caught you. Try again...";

    startButton.textContent = "TRY AGAIN";
}

// ======================================================
// DRAW GAME
// ======================================================

function drawGame() {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    drawMap();
    drawStageDecorations();

    drawTraps();
    drawSymbols();
    drawExit();
    drawPages();
    drawKey();

    drawDarkness();

    if (monster.active) {
        drawMonster();
    }

    drawPlayer();

    drawMonsterWarning();
    drawVignette();
    drawTrapFlash();
}

// ======================================================
// UPDATE
// ======================================================

function update(dt) {
    if (!gameRunning || gameEnded || gamePaused) return;

    animationTime += dt;

    updatePlayer(dt);
    updateAudio(dt);

    checkPages();
    updateSymbols();
    updateTraps(dt);
    updateMonster(dt);
    checkExit();
}

// ======================================================
// RESET AND START
// ======================================================

function resetGame() {
    setupStage();

    animationTime = 0;

    gameEnded = false;
    gameRunning = true;
    gamePaused = false;
    transitionPending = false;

    footstepTimer = 0;
    monsterSoundTimer = 0;
    wasMonsterActive = false;
    interactionWasDown = false;

    pauseOverlay.classList.remove("visible");
    settingsOverlay.classList.remove("visible");

    menu.classList.add("hidden");

    pauseButton.style.display = "block";

    lastTime = performance.now();

    drawGame();
}

function beginNextStage() {
    if (currentStage < 4) {
        currentStage++;
    } else {
        currentStage = 0;
    }

    resetGame();
}

startButton.addEventListener("click", () => {
    initAudio();

    if (transitionPending) {
        beginNextStage();
    } else if (gameEnded && currentStage === 4) {
        currentStage = 0;
        resetGame();
    } else {
        resetGame();
    }
});

// ======================================================
// GAME LOOP
// ======================================================

function gameLoop(timestamp) {
    const dt = Math.min(
        (timestamp - lastTime) / 1000 || 0,
        0.05
    );

    lastTime = timestamp;

    if (gameRunning && !gameEnded && !gamePaused) {
        update(dt);
        drawGame();
    }

    requestAnimationFrame(gameLoop);
}

// ======================================================
// PAUSE AND SETTINGS INTERFACE
// ======================================================

const gameArea = document.getElementById("game-area");

const interfaceStyle = document.createElement("style");

interfaceStyle.textContent = `
#pauseButton {
    position: absolute;
    top: 14px;
    right: 14px;
    z-index: 10;
    padding: 10px 17px;
    color: #eee5d8;
    background: rgba(15,12,12,.94);
    border: 1px solid #80645b;
    font-family: monospace;
    cursor: pointer;
    display: none;
}

#pauseButton:hover,
.extra-panel button:hover {
    background: #49302e;
}

#pauseOverlay,
#settingsOverlay {
    position: absolute;
    inset: 0;
    z-index: 30;
    display: none;
    align-items: center;
    justify-content: center;
    background: rgba(5,4,5,.93);
    color: #eee5d8;
    font-family: monospace;
}

#pauseOverlay.visible,
#settingsOverlay.visible {
    display: flex;
}

.extra-panel {
    width: min(390px, 88%);
    max-height: 90%;
    overflow-y: auto;
    padding: 28px;
    background: #151112;
    border: 1px solid #74544d;
    box-shadow: 0 0 35px #000;
    text-align: center;
}

.extra-panel h2 {
    color: #d4b6a0;
    letter-spacing: 4px;
    margin-top: 0;
}

.extra-panel button,
.extra-panel select {
    display: block;
    width: 100%;
    margin-top: 12px;
    padding: 12px;
    color: #eee5d8;
    background: #292020;
    border: 1px solid #76564d;
    font-family: monospace;
    cursor: pointer;
}

.extra-panel input[type="range"] {
    width: 100%;
    accent-color: #a65c52;
}

.extra-panel label {
    display: block;
    text-align: left;
    margin-top: 20px;
    color: #c8b8aa;
}

.extra-panel p {
    color: #a99b91;
    font-size: 12px;
}

#mainSettingsButton {
    margin-top: 12px;
}
`;

document.head.appendChild(interfaceStyle);

// ======================================================
// CREATE PAUSE BUTTON
// ======================================================

const pauseButton = document.createElement("button");

pauseButton.id = "pauseButton";
pauseButton.textContent = "Ⅱ PAUSE";

gameArea.appendChild(pauseButton);

// ======================================================
// CREATE PAUSE MENU
// ======================================================

const pauseOverlay = document.createElement("div");

pauseOverlay.id = "pauseOverlay";

pauseOverlay.innerHTML = `
    <div class="extra-panel">
        <h2>PAUSED</h2>
        <p>The hall is silent... for now.</p>

        <button id="resumeGameButton">RESUME</button>
        <button id="pauseSettingsButton">SETTINGS</button>
        <button id="mainMenuButton">MAIN MENU</button>
    </div>
`;

gameArea.appendChild(pauseOverlay);

// ======================================================
// CREATE SETTINGS MENU
// ======================================================

const settingsOverlay = document.createElement("div");

settingsOverlay.id = "settingsOverlay";

settingsOverlay.innerHTML = `
    <div class="extra-panel">
        <h2>SETTINGS</h2>

        <label for="volumeSlider">
            SOUND VOLUME
        </label>

        <input
            id="volumeSlider"
            type="range"
            min="0"
            max="100"
            value="80"
        >

        <p id="volumeValue">80%</p>

        <button id="muteButton">
            MUTE SOUND
        </button>

        <label for="qualitySelect">
            GRAPHICS QUALITY
        </label>

        <select id="qualitySelect">
            <option value="low">LOW</option>
            <option value="medium">MEDIUM</option>
            <option value="high" selected>HIGH</option>
        </select>

        <button id="closeSettingsButton">
            BACK
        </button>
    </div>
`;

gameArea.appendChild(settingsOverlay);

// ======================================================
// MAIN MENU SETTINGS BUTTON
// ======================================================

const mainSettingsButton = document.createElement("button");

mainSettingsButton.id = "mainSettingsButton";
mainSettingsButton.textContent = "SETTINGS";
mainSettingsButton.className = "extra-menu-button";

startButton.insertAdjacentElement(
    "afterend",
    mainSettingsButton
);

// ======================================================
// SETTINGS CONTROLS
// ======================================================

const volumeSlider =
    document.getElementById("volumeSlider");

const volumeValue =
    document.getElementById("volumeValue");

const muteButton =
    document.getElementById("muteButton");

const qualitySelect =
    document.getElementById("qualitySelect");

function openSettings() {
    settingsOverlay.classList.add("visible");

    volumeSlider.value =
        Math.round(savedVolume * 100);

    volumeValue.textContent =
        `${volumeSlider.value}%`;

    qualitySelect.value = graphicsQuality;

    muteButton.textContent = soundMuted
        ? "UNMUTE SOUND"
        : "MUTE SOUND";
}

function closeSettings() {
    settingsOverlay.classList.remove("visible");
}

volumeSlider.addEventListener("input", () => {
    savedVolume =
        Number(volumeSlider.value) / 100;

    volumeValue.textContent =
        `${volumeSlider.value}%`;

    if (savedVolume > 0 && soundMuted) {
        soundMuted = false;
        muteButton.textContent = "MUTE SOUND";
    }

    applyVolume();
});

muteButton.addEventListener("click", () => {
    soundMuted = !soundMuted;

    muteButton.textContent = soundMuted
        ? "UNMUTE SOUND"
        : "MUTE SOUND";

    applyVolume();
});

qualitySelect.addEventListener("change", () => {
    graphicsQuality = qualitySelect.value;

    setStatus(
        `GRAPHICS QUALITY: ${graphicsQuality.toUpperCase()}`
    );
});

mainSettingsButton.addEventListener(
    "click",
    openSettings
);

document
    .getElementById("pauseSettingsButton")
    .addEventListener("click", openSettings);

document
    .getElementById("closeSettingsButton")
    .addEventListener("click", closeSettings);

// ======================================================
// PAUSE AND RESUME
// ======================================================

function pauseGame() {
    if (
        !gameRunning ||
        gameEnded ||
        gamePaused
    ) {
        return;
    }

    gamePaused = true;
    gameRunning = false;

    player.moving = false;

    for (const key in keys) {
        keys[key] = false;
    }

    pauseOverlay.classList.add("visible");
}

function resumeGame() {
    if (!gamePaused) return;

    gamePaused = false;
    gameRunning = true;

    pauseOverlay.classList.remove("visible");
    settingsOverlay.classList.remove("visible");

    interactionWasDown = false;

    lastTime = performance.now();
}

pauseButton.addEventListener("click", pauseGame);

document
    .getElementById("resumeGameButton")
    .addEventListener("click", resumeGame);

// ======================================================
// MAIN MENU BUTTON
// ======================================================

document
    .getElementById("mainMenuButton")
    .addEventListener("click", () => {
        gamePaused = false;
        gameRunning = false;
        gameEnded = false;
        transitionPending = false;

        pauseOverlay.classList.remove("visible");
        settingsOverlay.classList.remove("visible");

        menu.classList.remove("hidden");

        menuTitle.textContent =
            "THE WHISPERING HALL";

        menuText.textContent =
            "Five places. Five mysteries. Find the way out before the darkness finds you.";

        startButton.textContent =
            "CONTINUE CHAPTER";

        pauseButton.style.display = "none";
    });

// ======================================================
// INITIALIZE
// ======================================================

menuTitle.textContent = "THE WHISPERING HALL";

menuText.textContent =
    "Five places. Five mysteries. Find the way out before the darkness finds you.";

startButton.textContent = "ENTER THE HOUSE";

pauseButton.style.display = "none";

setupStage();
drawGame();

requestAnimationFrame(gameLoop);
