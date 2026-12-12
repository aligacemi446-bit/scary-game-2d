// ======================================================
// THE WHISPERING HALL
// FIVE CHAPTERS - PALACE EDITION
// DEVICE SELECTION: COMPUTER / MOBILE
// ======================================================

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const menu = document.getElementById("menu");
const menuTitle = document.getElementById("menuTitle");
const menuText = document.getElementById("menuText");
const startButton = document.getElementById("startButton");
const pagesLabel = document.getElementById("pages");
const statusLabel = document.getElementById("status");

const gameArea = document.getElementById("game-area");

const pauseButton = document.getElementById("pauseButton");
const pauseMenu = document.getElementById("pauseMenu");
const resumeButton = document.getElementById("resumeButton");
const settingsButton = document.getElementById("settingsButton");
const settingsMenu = document.getElementById("settingsMenu");
const backButton = document.getElementById("backButton");

const volumeSlider = document.getElementById("volumeSlider");
const muteButton = document.getElementById("muteButton");
const qualitySelect = document.getElementById("qualitySelect");

const TILE_SIZE = 40;
const MAP_WIDTH = 20;
const MAP_HEIGHT = 13;

const WORLD_WIDTH = MAP_WIDTH * TILE_SIZE;
const WORLD_HEIGHT = MAP_HEIGHT * TILE_SIZE;

canvas.width = WORLD_WIDTH;
canvas.height = WORLD_HEIGHT;

// ======================================================
// DEVICE SELECTION SYSTEM
// ======================================================

let selectedDevice = localStorage.getItem("whisperingHallDevice") || null;

let deviceSelectOverlay = null;
let mobileControls = null;
let joystick = null;
let joystickKnob = null;
let mobileActionButton = null;
let changeDeviceButton = null;

let joystickActive = false;
let joystickPointerId = null;
let joystickX = 0;
let joystickY = 0;

let mobileInteractPressed = false;

function createDeviceStyles() {
    if (document.getElementById("deviceStyles")) return;

    const style = document.createElement("style");
    style.id = "deviceStyles";

    style.textContent = `
        #deviceSelectOverlay {
            position: absolute;
            inset: 0;
            z-index: 10000;
            display: none;
            align-items: center;
            justify-content: center;
            background: rgba(0,0,0,0.96);
            color: white;
            font-family: Arial, sans-serif;
            text-align: center;
        }

        #deviceSelectPanel {
            width: min(90%, 520px);
            padding: 30px 20px;
            border: 1px solid rgba(255,255,255,0.18);
            border-radius: 16px;
            background: rgba(18,18,22,0.98);
            box-shadow: 0 0 35px rgba(0,0,0,0.8);
        }

        #deviceSelectPanel h2 {
            margin: 0 0 12px;
            font-size: 25px;
            letter-spacing: 2px;
        }

        #deviceSelectPanel p {
            margin: 0 0 25px;
            color: #aaa;
            font-size: 14px;
        }

        .deviceOptions {
            display: flex;
            gap: 15px;
            justify-content: center;
        }

        .deviceOption {
            flex: 1;
            min-width: 0;
            padding: 20px 10px;
            border: 1px solid #444;
            border-radius: 12px;
            color: white;
            background: #17171d;
            cursor: pointer;
            transition: 0.2s;
        }

        .deviceOption:hover {
            background: #292933;
            border-color: #aaa;
            transform: translateY(-3px);
        }

        .deviceIcon {
            display: block;
            font-size: 48px;
            margin-bottom: 12px;
        }

        .deviceOption strong {
            display: block;
            font-size: 15px;
            letter-spacing: 1px;
        }

        #mobileControls {
            position: absolute;
            inset: 0;
            z-index: 500;
            display: none;
            pointer-events: none;
            user-select: none;
            touch-action: none;
        }

        #virtualJoystick {
            position: absolute;
            left: 25px;
            bottom: 25px;
            width: 125px;
            height: 125px;
            border-radius: 50%;
            border: 2px solid rgba(255,255,255,0.45);
            background: rgba(255,255,255,0.10);
            pointer-events: auto;
            touch-action: none;
        }

        #joystickKnob {
            position: absolute;
            width: 48px;
            height: 48px;
            left: 50%;
            top: 50%;
            transform: translate(-50%,-50%);
            border-radius: 50%;
            background: rgba(255,255,255,0.65);
            border: 2px solid rgba(255,255,255,0.8);
            box-shadow: 0 0 12px rgba(255,255,255,0.2);
        }

        #mobileActionButton {
            position: absolute;
            right: 28px;
            bottom: 40px;
            width: 78px;
            height: 78px;
            border-radius: 50%;
            border: 2px solid rgba(255,255,255,0.8);
            background: rgba(255,255,255,0.18);
            color: white;
            font-size: 17px;
            font-weight: bold;
            pointer-events: auto;
            touch-action: none;
        }

        #mobileActionButton:active {
            background: rgba(255,255,255,0.42);
            transform: scale(0.95);
        }

        #changeDeviceButton {
            margin-top: 10px;
            padding: 9px 15px;
            border: 1px solid #777;
            border-radius: 7px;
            color: white;
            background: #222;
            cursor: pointer;
        }

        #changeDeviceButton:hover {
            background: #383838;
        }

        @media (max-width: 600px) {
            #deviceSelectPanel {
                padding: 22px 12px;
            }

            #deviceSelectPanel h2 {
                font-size: 20px;
            }

            .deviceIcon {
                font-size: 38px;
            }

            .deviceOption {
                padding: 17px 7px;
            }

            #virtualJoystick {
                width: 110px;
                height: 110px;
                left: 15px;
                bottom: 15px;
            }

            #mobileActionButton {
                right: 18px;
                bottom: 25px;
                width: 68px;
                height: 68px;
            }
        }
    `;

    document.head.appendChild(style);
}

function createDeviceSelection() {
    createDeviceStyles();

    if (!gameArea) return;

    deviceSelectOverlay = document.createElement("div");
    deviceSelectOverlay.id = "deviceSelectOverlay";

    deviceSelectOverlay.innerHTML = `
        <div id="deviceSelectPanel">
            <h2>HOW DO YOU WANT TO PLAY?</h2>
            <p>Choose your device to continue.</p>

            <div class="deviceOptions">
                <button class="deviceOption" id="computerChoice">
                    <span class="deviceIcon">🖥️</span>
                    <strong>COMPUTER</strong>
                </button>

                <button class="deviceOption" id="mobileChoice">
                    <span class="deviceIcon">📱</span>
                    <strong>MOBILE</strong>
                </button>
            </div>
        </div>
    `;

    gameArea.appendChild(deviceSelectOverlay);

    document.getElementById("computerChoice").addEventListener("click", () => {
        chooseDevice("computer");
    });

    document.getElementById("mobileChoice").addEventListener("click", () => {
        chooseDevice("mobile");
    });

    mobileControls = document.createElement("div");
    mobileControls.id = "mobileControls";

    mobileControls.innerHTML = `
        <div id="virtualJoystick">
            <div id="joystickKnob"></div>
        </div>

        <button id="mobileActionButton">E</button>
    `;

    gameArea.appendChild(mobileControls);

    joystick = document.getElementById("virtualJoystick");
    joystickKnob = document.getElementById("joystickKnob");
    mobileActionButton = document.getElementById("mobileActionButton");

    setupMobileControls();
    createChangeDeviceButton();

    if (!selectedDevice) {
        showDeviceSelection();
    } else {
        updateDeviceControls();
    }
}

function showDeviceSelection() {
    if (!deviceSelectOverlay) return;

    if (typeof gameRunning !== "undefined" && gameRunning) {
        gameRunning = false;
    }

    if (pauseMenu) pauseMenu.style.display = "none";
    if (settingsMenu) settingsMenu.style.display = "none";
    if (menu) menu.style.display = "none";

    deviceSelectOverlay.style.display = "flex";

    if (mobileControls) {
        mobileControls.style.display = "none";
    }
}

function chooseDevice(device) {
    selectedDevice = device;
    localStorage.setItem("whisperingHallDevice", device);

    if (deviceSelectOverlay) {
        deviceSelectOverlay.style.display = "none";
    }

    updateDeviceControls();

    if (menu) {
        menu.style.display = "flex";
    }

    if (typeof gameRunning !== "undefined") {
        gameRunning = false;
    }

    if (typeof gameEnded !== "undefined") {
        gameEnded = false;
    }

    if (typeof transitionPending !== "undefined") {
        transitionPending = false;
    }
}

function updateDeviceControls() {
    if (!mobileControls) return;

    if (selectedDevice === "mobile") {
        mobileControls.style.display = "block";
    } else {
        mobileControls.style.display = "none";
        joystickX = 0;
        joystickY = 0;
        resetJoystick();
    }
}

function createChangeDeviceButton() {
    if (changeDeviceButton) return;

    const target = settingsMenu || pauseMenu || menu;

    if (!target) return;

    changeDeviceButton = document.createElement("button");
    changeDeviceButton.id = "changeDeviceButton";
    changeDeviceButton.textContent = "CHANGE DEVICE";

    changeDeviceButton.addEventListener("click", () => {
        showDeviceSelection();
    });

    target.appendChild(changeDeviceButton);
}

// ======================================================
// MOBILE JOYSTICK
// ======================================================

function setupMobileControls() {
    if (!joystick || !joystickKnob) return;

    joystick.addEventListener("pointerdown", (event) => {
        if (selectedDevice !== "mobile") return;

        event.preventDefault();

        joystickActive = true;
        joystickPointerId = event.pointerId;

        joystick.setPointerCapture(event.pointerId);

        updateJoystick(event);
    });

    joystick.addEventListener("pointermove", (event) => {
        if (!joystickActive) return;
        if (event.pointerId !== joystickPointerId) return;

        event.preventDefault();
        updateJoystick(event);
    });

    joystick.addEventListener("pointerup", (event) => {
        if (event.pointerId !== joystickPointerId) return;
        resetJoystick();
    });

    joystick.addEventListener("pointercancel", () => {
        resetJoystick();
    });

    if (mobileActionButton) {
        mobileActionButton.addEventListener("pointerdown", (event) => {
            event.preventDefault();
            mobileInteractPressed = true;
        });

        mobileActionButton.addEventListener("pointerup", (event) => {
            event.preventDefault();
            mobileInteractPressed = false;
            interact();
        });

        mobileActionButton.addEventListener("pointercancel", () => {
            mobileInteractPressed = false;
        });

        mobileActionButton.addEventListener("contextmenu", (event) => {
            event.preventDefault();
        });
    }
}

function updateJoystick(event) {
    const rect = joystick.getBoundingClientRect();

    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    let dx = event.clientX - centerX;
    let dy = event.clientY - centerY;

    const maxDistance = rect.width * 0.34;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > maxDistance) {
        dx = dx / distance * maxDistance;
        dy = dy / distance * maxDistance;
    }

    joystickX = dx / maxDistance;
    joystickY = dy / maxDistance;

    joystickKnob.style.left = `calc(50% + ${dx}px)`;
    joystickKnob.style.top = `calc(50% + ${dy}px)`;
    joystickKnob.style.transform = "translate(-50%, -50%)";
}

function resetJoystick() {
    joystickActive = false;
    joystickPointerId = null;

    joystickX = 0;
    joystickY = 0;

    if (joystickKnob) {
        joystickKnob.style.left = "50%";
        joystickKnob.style.top = "50%";
    }
}

// ======================================================
// GAME SETTINGS
// ======================================================

let gameRunning = false;
let gamePaused = false;
let gameEnded = false;
let transitionPending = false;

let currentStage = 0;
let pagesCollected = 0;
let totalPages = 0;

let lastTime = 0;
let deltaTime = 0;

let soundEnabled = true;
let masterVolume = 0.45;
let gameQuality = "high";

let audioContext = null;
let masterGain = null;

const keys = {};

let camera = {
    x: 0,
    y: 0
};

// ======================================================
// AUDIO SYSTEM
// ======================================================

function initAudio() {
    if (audioContext) return;

    try {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();

        masterGain = audioContext.createGain();
        masterGain.gain.value = masterVolume;
        masterGain.connect(audioContext.destination);
    } catch (error) {
        console.warn("Audio is not supported.");
    }
}

function playTone(frequency, duration, type = "sine", volume = 0.15) {
    if (!soundEnabled) return;

    initAudio();

    if (!audioContext || !masterGain) return;

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = type;
    oscillator.frequency.value = frequency;

    gain.gain.setValueAtTime(volume, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
        0.001,
        audioContext.currentTime + duration
    );

    oscillator.connect(gain);
    gain.connect(masterGain);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
}

function playCollectSound() {
    playTone(650, 0.12, "sine", 0.16);
    setTimeout(() => playTone(900, 0.16, "sine", 0.12), 70);
}

function playKeySound() {
    playTone(500, 0.12, "triangle", 0.15);
    setTimeout(() => playTone(720, 0.2, "triangle", 0.12), 100);
}

function playDoorSound() {
    playTone(110, 0.3, "sawtooth", 0.08);
}

function playScareSound() {
    playTone(55, 0.7, "sawtooth", 0.2);
    playTone(85, 0.6, "square", 0.08);
}

function playFootstep() {
    playTone(75 + Math.random() * 20, 0.045, "triangle", 0.025);
}

function updateVolume() {
    if (masterGain) {
        masterGain.gain.value = soundEnabled ? masterVolume : 0;
    }
}

// ======================================================
// MAP DEFINITIONS
// ======================================================

const WALL = 1;
const FLOOR = 0;

const stageNames = [
    "THE ABANDONED MANSION",
    "THE CURSED LIBRARY",
    "THE SILENT HOSPITAL",
    "THE FORGOTTEN STATION",
    "THE HEART OF DARKNESS"
];

const stageDescriptions = [
    "Something is watching you inside this mansion.",
    "The books remember everyone who entered.",
    "The halls are silent, but you are not alone.",
    "A forgotten train station hides an old secret.",
    "The truth is waiting in the heart of darkness."
];

const stageMaps = [
    [
        "11111111111111111111",
        "10000000000000000001",
        "10111101111011111001",
        "10000100001000001001",
        "11110111001011101001",
        "10000001000000100001",
        "10111001111110111001",
        "10001000000000100001",
        "10101111011110101111",
        "10000000010000000001",
        "11101111010111101101",
        "10000000000000000001",
        "11111111111111111111"
    ],
    [
        "11111111111111111111",
        "10000000000000000001",
        "10111011101110111001",
        "10001000100010001001",
        "11101010111010101001",
        "10000010000010000001",
        "10111011101110111001",
        "10001000000000100001",
        "10101111101111101001",
        "10000000100000000001",
        "11101110111011101101",
        "10000000000000000001",
        "11111111111111111111"
    ],
    [
        "11111111111111111111",
        "10000000000000000001",
        "10111101111101111001",
        "10000100000100001001",
        "11110111110111101001",
        "10000000000000000001",
        "10111011101110111001",
        "10001000000000100001",
        "10101111011110101111",
        "10000000010000000001",
        "11101111010111101101",
        "10000000000000000001",
        "11111111111111111111"
    ],
    [
        "11111111111111111111",
        "10000000000000000001",
        "10111011101110111001",
        "10001000000000100001",
        "11101011101110101111",
        "10000000100000000001",
        "10111110111011111001",
        "10000000000000000001",
        "10111011101110111001",
        "10001000000000100001",
        "11101011101110101111",
        "10000000000000000001",
        "11111111111111111111"
    ],
    [
        "11111111111111111111",
        "10000000000000000001",
        "10111101111101111001",
        "10000100000100001001",
        "11110111110111101001",
        "10000000000000000001",
        "10111011101110111001",
        "10001000000000100001",
        "10101111011110101111",
        "10000000010000000001",
        "11101111010111101101",
        "10000000000000000001",
        "11111111111111111111"
    ]
];

// ======================================================
// CURRENT MAP
// ======================================================

let map = [];

function loadMap(stageIndex) {
    const source = stageMaps[stageIndex];

    map = source.map(row => row.split("").map(Number));
}

function isWallAt(x, y) {
    const tileX = Math.floor(x / TILE_SIZE);
    const tileY = Math.floor(y / TILE_SIZE);

    if (
        tileX < 0 ||
        tileY < 0 ||
        tileX >= MAP_WIDTH ||
        tileY >= MAP_HEIGHT
    ) {
        return true;
    }

    return map[tileY][tileX] === WALL;
}

function isBlocked(x, y, radius = 10) {
    return (
        isWallAt(x - radius, y - radius) ||
        isWallAt(x + radius, y - radius) ||
        isWallAt(x - radius, y + radius) ||
        isWallAt(x + radius, y + radius)
    );
}

// ======================================================
// PLAYER
// ======================================================

const player = {
    x: 80,
    y: 80,
    width: 25,
    height: 30,
    speed: 145,
    direction: "down",
    moving: false,
    frame: 0,
    frameTimer: 0,
    lightRadius: 170,
    health: 100,
    invulnerable: 0
};

function resetPlayer() {
    player.x = TILE_SIZE * 1.5;
    player.y = TILE_SIZE * 1.5;

    player.direction = "down";
    player.moving = false;
    player.frame = 0;
    player.frameTimer = 0;

    player.health = 100;
    player.invulnerable = 0;
}

// ======================================================
// PLAYER SPRITE
// ======================================================

const playerImage = new Image();
playerImage.src = "player-sprites.png";

let playerSpriteLoaded = false;

playerImage.onload = () => {
    playerSpriteLoaded = true;
};

playerImage.onerror = () => {
    playerSpriteLoaded = false;
};

// ======================================================
// MONSTER
// ======================================================

const monster = {
    x: 0,
    y: 0,
    width: 35,
    height: 38,
    speed: 55,
    active: false,
    frame: 0,
    frameTimer: 0,
    direction: "down",
    detectionRange: 250,
    chaseRange: 450,
    lastKnownX: 0,
    lastKnownY: 0,
    alert: false
};

const monsterImage = new Image();
monsterImage.src = "monster-sprites.png";

let monsterSpriteLoaded = false;

monsterImage.onload = () => {
    monsterSpriteLoaded = true;
};

monsterImage.onerror = () => {
    monsterSpriteLoaded = false;
};

function resetMonster() {
    monster.x = WORLD_WIDTH - TILE_SIZE * 2;
    monster.y = WORLD_HEIGHT - TILE_SIZE * 2;

    monster.active = true;
    monster.speed = 55;
    monster.alert = false;

    monster.lastKnownX = monster.x;
    monster.lastKnownY = monster.y;
}

// ======================================================
// COLLECTIBLES
// ======================================================

let pages = [];
let keysInStage = [];
let symbols = [];

let exitDoor = {
    x: 0,
    y: 0,
    width: 35,
    height: 45,
    unlocked: false
};

function createCollectibles() {
    pages = [];
    keysInStage = [];
    symbols = [];

    const positions = [
        { x: 5, y: 2 },
        { x: 15, y: 3 },
        { x: 3, y: 8 },
        { x: 14, y: 9 }
    ];

    positions.forEach((position, index) => {
        const x = position.x * TILE_SIZE + TILE_SIZE / 2;
        const y = position.y * TILE_SIZE + TILE_SIZE / 2;

        if (!isWallAt(x, y)) {
            pages.push({
                x,
                y,
                collected: false,
                pulse: Math.random() * Math.PI * 2
            });
        }
    });

    const keyPositions = [
        { x: 17, y: 2 },
        { x: 2, y: 10 }
    ];

    keyPositions.forEach(position => {
        const x = position.x * TILE_SIZE + TILE_SIZE / 2;
        const y = position.y * TILE_SIZE + TILE_SIZE / 2;

        if (!isWallAt(x, y)) {
            keysInStage.push({
                x,
                y,
                collected: false
            });
        }
    });

    const symbolPositions = [
        { x: 10, y: 3 },
        { x: 7, y: 9 },
        { x: 16, y: 6 }
    ];

    symbolPositions.forEach((position, index) => {
        const x = position.x * TILE_SIZE + TILE_SIZE / 2;
        const y = position.y * TILE_SIZE + TILE_SIZE / 2;

        if (!isWallAt(x, y)) {
            symbols.push({
                x,
                y,
                index,
                collected: false
            });
        }
    });

    exitDoor.x = TILE_SIZE * 18 + TILE_SIZE / 2;
    exitDoor.y = TILE_SIZE * 11 + TILE_SIZE / 2;
    exitDoor.unlocked = false;
}

// ======================================================
// DECORATIONS
// ======================================================

let decorations = [];

function createDecorations() {
    decorations = [];

    for (let y = 1; y < MAP_HEIGHT - 1; y++) {
        for (let x = 1; x < MAP_WIDTH - 1; x++) {
            if (map[y][x] !== FLOOR) continue;

            const chance = Math.random();

            if (chance < 0.035) {
                decorations.push({
                    type: "candle",
                    x: x * TILE_SIZE + TILE_SIZE / 2,
                    y: y * TILE_SIZE + TILE_SIZE / 2,
                    flicker: Math.random() * 10
                });
            } else if (chance < 0.055) {
                decorations.push({
                    type: "vase",
                    x: x * TILE_SIZE + TILE_SIZE / 2,
                    y: y * TILE_SIZE + TILE_SIZE / 2
                });
            } else if (chance < 0.07) {
                decorations.push({
                    type: "rug",
                    x: x * TILE_SIZE + TILE_SIZE / 2,
                    y: y * TILE_SIZE + TILE_SIZE / 2
                });
            } else if (chance < 0.085) {
                decorations.push({
                    type: "painting",
                    x: x * TILE_SIZE + TILE_SIZE / 2,
                    y: y * TILE_SIZE + TILE_SIZE / 2
                });
            }
        }
    }
}

// ======================================================
// PARTICLES
// ======================================================

let particles = [];

function createParticles(x, y, amount = 10, color = "#d7c28b") {
    for (let i = 0; i < amount; i++) {
        particles.push({
            x,
            y,
            vx: (Math.random() - 0.5) * 90,
            vy: (Math.random() - 0.5) * 90,
            life: 0.5 + Math.random() * 0.5,
            maxLife: 1,
            size: 2 + Math.random() * 3,
            color
        });
    }
}

function updateParticles(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
        const particle = particles[i];

        particle.x += particle.vx * dt;
        particle.y += particle.vy * dt;
        particle.life -= dt;

        if (particle.life <= 0) {
            particles.splice(i, 1);
        }
    }
}

function drawParticles() {
    for (const particle of particles) {
        const alpha = Math.max(0, particle.life / particle.maxLife);

        ctx.globalAlpha = alpha;
        ctx.fillStyle = particle.color;

        ctx.beginPath();
        ctx.arc(
            particle.x,
            particle.y,
            particle.size,
            0,
            Math.PI * 2
        );
        ctx.fill();
    }

    ctx.globalAlpha = 1;
}

// ======================================================
// INPUT
// ======================================================

window.addEventListener("keydown", event => {
    keys[event.key.toLowerCase()] = true;

    if (
        event.key.startsWith("Arrow") ||
        event.key === " "
    ) {
        event.preventDefault();
    }

    if (event.key.toLowerCase() === "e") {
        interact();
    }

    if (event.key === "Escape") {
        togglePause();
    }
});

window.addEventListener("keyup", event => {
    keys[event.key.toLowerCase()] = false;
});

function getMovementInput() {
    let horizontal = 0;
    let vertical = 0;

    if (selectedDevice === "mobile") {
        horizontal = joystickX;
        vertical = joystickY;
    } else {
        if (keys["a"] || keys["arrowleft"]) horizontal -= 1;
        if (keys["d"] || keys["arrowright"]) horizontal += 1;
        if (keys["w"] || keys["arrowup"]) vertical -= 1;
        if (keys["s"] || keys["arrowdown"]) vertical += 1;
    }

    const length = Math.sqrt(
        horizontal * horizontal + vertical * vertical
    );

    if (length > 1) {
        horizontal /= length;
        vertical /= length;
    }

    return { horizontal, vertical };
}

// ======================================================
// PLAYER MOVEMENT
// ======================================================

let footstepTimer = 0;

function updatePlayer(dt) {
    const input = getMovementInput();

    let dx = input.horizontal;
    let dy = input.vertical;

    player.moving = Math.abs(dx) > 0.05 || Math.abs(dy) > 0.05;

    if (player.moving) {
        if (Math.abs(dx) > Math.abs(dy)) {
            player.direction = dx > 0 ? "right" : "left";
        } else {
            player.direction = dy > 0 ? "down" : "up";
        }

        const moveX = dx * player.speed * dt;
        const moveY = dy * player.speed * dt;

        if (!isBlocked(player.x + moveX, player.y, 10)) {
            player.x += moveX;
        }

        if (!isBlocked(player.x, player.y + moveY, 10)) {
            player.y += moveY;
        }

        player.frameTimer += dt;

        if (player.frameTimer > 0.13) {
            player.frame = (player.frame + 1) % 4;
            player.frameTimer = 0;
        }

        footstepTimer -= dt;

        if (footstepTimer <= 0) {
            playFootstep();
            footstepTimer = 0.32;
        }
    } else {
        player.frame = 0;
    }

    if (player.invulnerable > 0) {
        player.invulnerable -= dt;
    }
}

// ======================================================
// INTERACTION
// ======================================================

function interact() {
    if (!gameRunning || gamePaused || gameEnded) return;

    const distanceToExit = Math.hypot(
        player.x - exitDoor.x,
        player.y - exitDoor.y
    );

    if (distanceToExit < 65) {
        if (exitDoor.unlocked) {
            completeStage();
        } else {
            showMessage("THE EXIT IS LOCKED. FIND THE KEY.");
        }
    }
}

// ======================================================
// MESSAGE SYSTEM
// ======================================================

let messageText = "";
let messageTimer = 0;

function showMessage(text) {
    messageText = text;
    messageTimer = 2.5;
}

// ======================================================
// COLLECTING OBJECTS
// ======================================================

function updateCollectibles(dt) {
    for (const page of pages) {
        if (page.collected) continue;

        page.pulse += dt * 3;

        const distance = Math.hypot(
            player.x - page.x,
            player.y - page.y
        );

        if (distance < 25) {
            page.collected = true;
            pagesCollected++;

            playCollectSound();
            createParticles(page.x, page.y, 14, "#e8d6a1");

            updateHUD();
            showMessage("PAGE COLLECTED");
        }
    }

    for (const key of keysInStage) {
        if (key.collected) continue;

        const distance = Math.hypot(
            player.x - key.x,
            player.y - key.y
        );

        if (distance < 25) {
            key.collected = true;

            playKeySound();
            createParticles(key.x, key.y, 18, "#e8c65a");

            exitDoor.unlocked = true;

            showMessage("YOU FOUND THE EXIT KEY.");
        }
    }

    for (const symbol of symbols) {
        if (symbol.collected) continue;

        const distance = Math.hypot(
            player.x - symbol.x,
            player.y - symbol.y
        );

        if (distance < 23) {
            symbol.collected = true;

            playCollectSound();
            createParticles(symbol.x, symbol.y, 12, "#a98bd8");

            showMessage("AN ANCIENT SYMBOL...");
        }
    }
}

// ======================================================
// MONSTER AI
// ======================================================

function updateMonster(dt) {
    if (!monster.active || !gameRunning) return;

    const distance = Math.hypot(
        player.x - monster.x,
        player.y - monster.y
    );

    if (distance < monster.detectionRange) {
        monster.alert = true;
        monster.lastKnownX = player.x;
        monster.lastKnownY = player.y;
    }

    if (monster.alert && distance < monster.chaseRange) {
        const dx = player.x - monster.x;
        const dy = player.y - monster.y;

        const length = Math.hypot(dx, dy) || 1;

        const moveX = dx / length * monster.speed * dt;
        const moveY = dy / length * monster.speed * dt;

        const nextX = monster.x + moveX;
        const nextY = monster.y + moveY;

        if (!isBlocked(nextX, monster.y, 12)) {
            monster.x = nextX;
        }

        if (!isBlocked(monster.x, nextY, 12)) {
            monster.y = nextY;
        }

        if (Math.abs(dx) > Math.abs(dy)) {
            monster.direction = dx > 0 ? "right" : "left";
        } else {
            monster.direction = dy > 0 ? "down" : "up";
        }
    }

    monster.frameTimer += dt;

    if (monster.frameTimer > 0.16) {
        monster.frame = (monster.frame + 1) % 4;
        monster.frameTimer = 0;
    }

    if (distance < 25 && player.invulnerable <= 0) {
        player.health -= 25;
        player.invulnerable = 1.5;

        playScareSound();

        const pushX = player.x - monster.x;
        const pushY = player.y - monster.y;
        const length = Math.hypot(pushX, pushY) || 1;

        const newX = player.x + pushX / length * 35;
        const newY = player.y + pushY / length * 35;

        if (!isBlocked(newX, player.y, 10)) {
            player.x = newX;
        }

        if (!isBlocked(player.x, newY, 10)) {
            player.y = newY;
        }

        if (player.health <= 0) {
            endGame();
        }
    }
}

// ======================================================
// CAMERA
// ======================================================

function updateCamera() {
    camera.x = player.x - canvas.width / 2;
    camera.y = player.y - canvas.height / 2;

    camera.x = Math.max(
        0,
        Math.min(WORLD_WIDTH - canvas.width, camera.x)
    );

    camera.y = Math.max(
        0,
        Math.min(WORLD_HEIGHT - canvas.height, camera.y)
    );
}

// ======================================================
// DRAW FLOOR
// ======================================================

function drawFloor() {
    ctx.fillStyle = "#24211f";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let y = 0; y < MAP_HEIGHT; y++) {
        for (let x = 0; x < MAP_WIDTH; x++) {
            const tileX = x * TILE_SIZE - camera.x;
            const tileY = y * TILE_SIZE - camera.y;

            if (map[y][x] === WALL) {
                drawWallTile(tileX, tileY, x, y);
            } else {
                drawFloorTile(tileX, tileY, x, y);
            }
        }
    }
}

function drawFloorTile(x, y, tileX, tileY) {
    const alternate = (tileX + tileY) % 2 === 0;

    ctx.fillStyle = alternate ? "#39312b" : "#332c27";
    ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);

    ctx.strokeStyle = "rgba(0,0,0,0.12)";
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, TILE_SIZE, TILE_SIZE);
}

function drawWallTile(x, y, tileX, tileY) {
    const alternate = (tileX + tileY) % 2 === 0;

    ctx.fillStyle = alternate ? "#51463d" : "#463c35";
    ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);

    ctx.fillStyle = "rgba(255,255,255,0.07)";
    ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, 4);

    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.fillRect(x + 2, y + TILE_SIZE - 5, TILE_SIZE - 4, 3);

    ctx.strokeStyle = "#241f1b";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, TILE_SIZE, TILE_SIZE);

    if (tileY > 0 && map[tileY - 1][tileX] === FLOOR) {
        ctx.fillStyle = "#68594c";
        ctx.fillRect(x, y, TILE_SIZE, 5);
    }
}

// ======================================================
// DECORATIONS DRAWING
// ======================================================

function drawDecorations() {
    for (const decoration of decorations) {
        const x = decoration.x - camera.x;
        const y = decoration.y - camera.y;

        if (
            x < -60 ||
            y < -60 ||
            x > canvas.width + 60 ||
            y > canvas.height + 60
        ) {
            continue;
        }

        if (decoration.type === "candle") {
            drawCandle(x, y, decoration.flicker);
        } else if (decoration.type === "vase") {
            drawVase(x, y);
        } else if (decoration.type === "rug") {
            drawRug(x, y);
        } else if (decoration.type === "painting") {
            drawPainting(x, y);
        }
    }
}

function drawCandle(x, y, flicker) {
    const time = performance.now() / 180 + flicker;
    const flameSize = 4 + Math.sin(time) * 1.5;

    ctx.fillStyle = "#9d8a73";
    ctx.fillRect(x - 5, y - 4, 10, 14);

    ctx.fillStyle = "#e0d2b4";
    ctx.fillRect(x - 4, y - 6, 8, 3);

    ctx.fillStyle = "#fff2b7";
    ctx.beginPath();
    ctx.ellipse(
        x,
        y - 11,
        3,
        flameSize,
        0,
        0,
        Math.PI * 2
    );
    ctx.fill();

    ctx.fillStyle = "rgba(255,220,130,0.08)";
    ctx.beginPath();
    ctx.arc(x, y - 8, 25 + flameSize, 0, Math.PI * 2);
    ctx.fill();
}

function drawVase(x, y) {
    ctx.fillStyle = "#65504a";

    ctx.beginPath();
    ctx.moveTo(x - 8, y - 8);
    ctx.lineTo(x + 8, y - 8);
    ctx.lineTo(x + 10, y + 8);
    ctx.lineTo(x + 5, y + 13);
    ctx.lineTo(x - 5, y + 13);
    ctx.lineTo(x - 10, y + 8);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#9b7a66";
    ctx.lineWidth = 2;
    ctx.stroke();
}

function drawRug(x, y) {
    ctx.fillStyle = "#542d2b";
    ctx.fillRect(x - 15, y - 10, 30, 20);

    ctx.strokeStyle = "#b18a60";
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 12, y - 7, 24, 14);

    ctx.fillStyle = "#b18a60";
    ctx.fillRect(x - 2, y - 2, 4, 4);
}

function drawPainting(x, y) {
    ctx.fillStyle = "#30251e";
    ctx.fillRect(x - 12, y - 17, 24, 34);

    ctx.fillStyle = "#9c805c";
    ctx.fillRect(x - 9, y - 14, 18, 28);

    ctx.fillStyle = "#40352e";
    ctx.fillRect(x - 6, y - 11, 12, 22);

    ctx.fillStyle = "#a18b70";
    ctx.beginPath();
    ctx.arc(x, y - 4, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#352d27";
    ctx.fillRect(x - 4, y + 1, 8, 7);
}

// ======================================================
// DRAW COLLECTIBLES
// ======================================================

function drawCollectibles() {
    for (const page of pages) {
        if (page.collected) continue;

        const x = page.x - camera.x;
        const y = page.y - camera.y;

        const pulse = Math.sin(page.pulse) * 2;

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-0.12);

        ctx.fillStyle = "#e4d7b9";
        ctx.fillRect(-7, -10 + pulse, 14, 20);

        ctx.strokeStyle = "#8d795d";
        ctx.lineWidth = 1;
        ctx.strokeRect(-7, -10 + pulse, 14, 20);

        ctx.strokeStyle = "#77664f";
        ctx.beginPath();
        ctx.moveTo(-4, -4 + pulse);
        ctx.lineTo(4, -4 + pulse);
        ctx.moveTo(-4, 0 + pulse);
        ctx.lineTo(3, 0 + pulse);
        ctx.moveTo(-4, 4 + pulse);
        ctx.lineTo(2, 4 + pulse);
        ctx.stroke();

        ctx.restore();
    }

    for (const key of keysInStage) {
        if (key.collected) continue;

        const x = key.x - camera.x;
        const y = key.y - camera.y;

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.sin(performance.now() / 500) * 0.12);

        ctx.strokeStyle = "#d9b84f";
        ctx.lineWidth = 4;

        ctx.beginPath();
        ctx.arc(-4, -5, 6, 0, Math.PI * 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(2, 0);
        ctx.lineTo(12, 10);
        ctx.lineTo(9, 13);
        ctx.moveTo(7, 6);
        ctx.lineTo(4, 9);
        ctx.stroke();

        ctx.restore();
    }

    for (const symbol of symbols) {
        if (symbol.collected) continue;

        const x = symbol.x - camera.x;
        const y = symbol.y - camera.y;

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(performance.now() / 1800);

        ctx.strokeStyle = "#b49adf";
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(0, -10);
        ctx.lineTo(9, 0);
        ctx.lineTo(0, 10);
        ctx.lineTo(-9, 0);
        ctx.closePath();
        ctx.stroke();

        ctx.restore();
    }
}

// ======================================================
// DRAW EXIT
// ======================================================

function drawExit() {
    const x = exitDoor.x - camera.x;
    const y = exitDoor.y - camera.y;

    ctx.fillStyle = "#241c19";
    ctx.fillRect(x - 18, y - 25, 36, 50);

    ctx.fillStyle = exitDoor.unlocked ? "#4d6a4d" : "#603d36";
    ctx.fillRect(x - 14, y - 21, 28, 46);

    ctx.strokeStyle = "#9a8061";
    ctx.lineWidth = 3;
    ctx.strokeRect(x - 18, y - 25, 36, 50);

    ctx.fillStyle = "#d6b76d";
    ctx.beginPath();
    ctx.arc(x + 8, y, 2, 0, Math.PI * 2);
    ctx.fill();

    if (exitDoor.unlocked) {
        ctx.fillStyle = "rgba(160,220,150,0.14)";
        ctx.beginPath();
        ctx.arc(x, y, 35, 0, Math.PI * 2);
        ctx.fill();
    }
}

// ======================================================
// DRAW PLAYER
// ======================================================

function drawPlayer() {
    const x = player.x - camera.x;
    const y = player.y - camera.y;

    if (player.invulnerable > 0 && Math.floor(performance.now() / 90) % 2 === 0) {
        return;
    }

    if (playerSpriteLoaded) {
        const frameWidth = playerImage.width / 4;
        const frameHeight = playerImage.height / 4;

        let row = 0;

        if (player.direction === "down") row = 0;
        if (player.direction === "left") row = 1;
        if (player.direction === "right") row = 2;
        if (player.direction === "up") row = 3;

        const frame = player.moving ? player.frame : 0;

        ctx.drawImage(
            playerImage,
            frame * frameWidth,
            row * frameHeight,
            frameWidth,
            frameHeight,
            x - 21,
            y - 25,
            42,
            50
        );
    } else {
        ctx.fillStyle = "#d9d4cc";
        ctx.beginPath();
        ctx.arc(x, y - 8, 9, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#3b4a57";
        ctx.fillRect(x - 8, y, 16, 19);
    }
}

// ======================================================
// DRAW MONSTER
// ======================================================

function drawMonster() {
    if (!monster.active) return;

    const x = monster.x - camera.x;
    const y = monster.y - camera.y;

    if (monsterSpriteLoaded) {
        const frameWidth = monsterImage.width / 4;
        const frameHeight = monsterImage.height / 4;

        let row = 0;

        if (monster.direction === "down") row = 0;
        if (monster.direction === "left") row = 1;
        if (monster.direction === "right") row = 2;
        if (monster.direction === "up") row = 3;

        ctx.drawImage(
            monsterImage,
            monster.frame * frameWidth,
            row * frameHeight,
            frameWidth,
            frameHeight,
            x - 39,
            y - 44,
            78,
            88
        );
    } else {
        ctx.fillStyle = "#171316";
        ctx.beginPath();
        ctx.ellipse(x, y, 17, 24, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#c22b2b";
        ctx.fillRect(x - 8, y - 8, 5, 4);
        ctx.fillRect(x + 3, y - 8, 5, 4);
    }
}

// ======================================================
// LIGHTING SYSTEM
// ======================================================

function drawLighting() {
    const playerX = player.x - camera.x;
    const playerY = player.y - camera.y;

    ctx.save();

    ctx.fillStyle = "rgba(0,0,0,0.91)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.globalCompositeOperation = "destination-out";

    const light = ctx.createRadialGradient(
        playerX,
        playerY,
        15,
        playerX,
        playerY,
        player.lightRadius
    );

    light.addColorStop(0, "rgba(255,255,255,1)");
    light.addColorStop(0.45, "rgba(255,255,255,0.95)");
    light.addColorStop(0.75, "rgba(255,255,255,0.5)");
    light.addColorStop(1, "rgba(255,255,255,0)");

    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.arc(
        playerX,
        playerY,
        player.lightRadius,
        0,
        Math.PI * 2
    );
    ctx.fill();

    for (const decoration of decorations) {
        if (decoration.type !== "candle") continue;

        const x = decoration.x - camera.x;
        const y = decoration.y - camera.y;

        const candleLight = ctx.createRadialGradient(
            x,
            y - 8,
            2,
            x,
            y - 8,
            48
        );

        candleLight.addColorStop(0, "rgba(255,255,255,0.55)");
        candleLight.addColorStop(1, "rgba(255,255,255,0)");

        ctx.fillStyle = candleLight;
        ctx.beginPath();
        ctx.arc(x, y - 8, 48, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.restore();

    ctx.save();

    const edge = ctx.createRadialGradient(
        canvas.width / 2,
        canvas.height / 2,
        120,
        canvas.width / 2,
        canvas.height / 2,
        440
    );

    edge.addColorStop(0, "rgba(0,0,0,0)");
    edge.addColorStop(1, "rgba(0,0,0,0.55)");

    ctx.fillStyle = edge;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.restore();
}

// ======================================================
// HUD
// ======================================================

function updateHUD() {
    if (pagesLabel) {
        pagesLabel.textContent = `Pages: ${pagesCollected}/${totalPages}`;
    }

    if (statusLabel) {
        statusLabel.textContent = `Health: ${player.health}`;
    }
}

function drawHUD() {
    ctx.save();

    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.fillRect(10, 10, 150, 44);

    ctx.fillStyle = "#e6dcc8";
    ctx.font = "15px Arial";
    ctx.fillText(`Pages: ${pagesCollected}/${totalPages}`, 20, 28);
    ctx.fillText(`Health: ${player.health}`, 20, 46);

    ctx.restore();

    if (messageTimer > 0) {
        ctx.save();

        ctx.font = "bold 16px Arial";
        ctx.textAlign = "center";

        const width = Math.min(
            canvas.width - 40,
            ctx.measureText(messageText).width + 40
        );

        ctx.fillStyle = "rgba(0,0,0,0.7)";
        ctx.fillRect(
            canvas.width / 2 - width / 2,
            canvas.height - 65,
            width,
            38
        );

        ctx.fillStyle = "#f0e8d8";
        ctx.fillText(
            messageText,
            canvas.width / 2,
            canvas.height - 41
        );

        ctx.restore();
    }
}

// ======================================================
// STAGE SETUP
// ======================================================

function setupStage() {
    loadMap(currentStage);

    resetPlayer();
    resetMonster();

    createCollectibles();
    createDecorations();

    particles = [];

    totalPages = pages.length;
    pagesCollected = 0;

    updateHUD();

    if (menuTitle) {
        menuTitle.textContent = stageNames[currentStage];
    }

    if (menuText) {
        menuText.textContent = stageDescriptions[currentStage];
    }

    exitDoor.unlocked = false;

    updateCamera();
}

// ======================================================
// GAME START
// ======================================================

function startGame() {
    initAudio();

    if (audioContext && audioContext.state === "suspended") {
        audioContext.resume();
    }

    if (!selectedDevice) {
        showDeviceSelection();
        return;
    }

    if (menu) menu.style.display = "none";
    if (pauseMenu) pauseMenu.style.display = "none";
    if (settingsMenu) settingsMenu.style.display = "none";

    gameRunning = true;
    gamePaused = false;
    gameEnded = false;

    setupStage();

    pauseButton.style.display = "block";

    updateDeviceControls();

    lastTime = performance.now();

    requestAnimationFrame(gameLoop);
}

// ======================================================
// STAGE COMPLETION
// ======================================================

function completeStage() {
    if (transitionPending) return;

    transitionPending = true;
    gameRunning = false;

    playDoorSound();

    if (currentStage < stageMaps.length - 1) {
        currentStage++;

        if (menuTitle) {
            menuTitle.textContent = "CHAPTER COMPLETED";
        }

        if (menuText) {
            menuText.textContent = `You escaped ${stageNames[currentStage - 1]}. Prepare for the next chapter.`;
        }

        startButton.textContent = "CONTINUE";

        if (menu) menu.style.display = "flex";

        startButton.onclick = () => {
            transitionPending = false;
            startButton.textContent = "START";
            startButton.onclick = startGame;
            startGame();
        };
    } else {
        if (menuTitle) {
            menuTitle.textContent = "THE END";
        }

        if (menuText) {
            menuText.textContent = "You uncovered the secrets of The Whispering Hall.";
        }

        startButton.textContent = "PLAY AGAIN";

        if (menu) menu.style.display = "flex";

        startButton.onclick = () => {
            currentStage = 0;
            pagesCollected = 0;
            startButton.textContent = "START";
            startButton.onclick = startGame;
            transitionPending = false;
            startGame();
        };
    }

    pauseButton.style.display = "none";
}

// ======================================================
// GAME OVER
// ======================================================

function endGame() {
    gameRunning = false;
    gameEnded = true;

    playScareSound();

    if (menuTitle) {
        menuTitle.textContent = "YOU WERE FOUND";
    }

    if (menuText) {
        menuText.textContent = "The darkness has claimed this chapter. Try again.";
    }

    startButton.textContent = "TRY AGAIN";

    if (menu) menu.style.display = "flex";

    startButton.onclick = () => {
        startButton.textContent = "START";
        startButton.onclick = startGame;
        startGame();
    };

    pauseButton.style.display = "none";
}

// ======================================================
// PAUSE SYSTEM
// ======================================================

function togglePause() {
    if (!gameRunning || gameEnded) return;

    gamePaused = !gamePaused;

    if (gamePaused) {
        pauseMenu.style.display = "flex";
    } else {
        pauseMenu.style.display = "none";
        lastTime = performance.now();
        requestAnimationFrame(gameLoop);
    }
}

if (pauseButton) {
    pauseButton.addEventListener("click", togglePause);
}

if (resumeButton) {
    resumeButton.addEventListener("click", () => {
        gamePaused = false;
        pauseMenu.style.display = "none";
        lastTime = performance.now();
        requestAnimationFrame(gameLoop);
    });
}

if (settingsButton) {
    settingsButton.addEventListener("click", () => {
        if (pauseMenu) pauseMenu.style.display = "none";
        if (settingsMenu) settingsMenu.style.display = "flex";
    });
}

if (backButton) {
    backButton.addEventListener("click", () => {
        if (settingsMenu) settingsMenu.style.display = "none";
        if (pauseMenu) pauseMenu.style.display = "flex";
    });
}

// ======================================================
// SETTINGS
// ======================================================

if (volumeSlider) {
    volumeSlider.addEventListener("input", () => {
        masterVolume = Number(volumeSlider.value);
        updateVolume();
    });
}

if (muteButton) {
    muteButton.addEventListener("click", () => {
        soundEnabled = !soundEnabled;

        muteButton.textContent = soundEnabled ? "MUTE" : "UNMUTE";

        updateVolume();
    });
}

if (qualitySelect) {
    qualitySelect.addEventListener("change", () => {
        gameQuality = qualitySelect.value;

        if (gameQuality === "low") {
            player.lightRadius = 135;
        } else if (gameQuality === "medium") {
            player.lightRadius = 155;
        } else {
            player.lightRadius = 170;
        }
    });
}

// ======================================================
// MAIN UPDATE
// ======================================================

function updateGame(dt) {
    if (!gameRunning || gamePaused || gameEnded) return;

    updatePlayer(dt);
    updateMonster(dt);
    updateCollectibles(dt);
    updateParticles(dt);

    updateCamera();

    if (messageTimer > 0) {
        messageTimer -= dt;
    }
}

// ======================================================
// MAIN DRAW
// ======================================================

function drawGame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawFloor();
    drawDecorations();
    drawExit();
    drawCollectibles();

    drawParticles();
    drawMonster();
    drawPlayer();

    drawLighting();
    drawHUD();
}

// ======================================================
// GAME LOOP
// ======================================================

function gameLoop(timestamp) {
    if (!gameRunning || gamePaused || gameEnded) return;

    deltaTime = (timestamp - lastTime) / 1000;
    lastTime = timestamp;

    deltaTime = Math.min(deltaTime, 0.05);

    updateGame(deltaTime);
    drawGame();

    if (gameRunning && !gamePaused && !gameEnded) {
        requestAnimationFrame(gameLoop);
    }
}

// ======================================================
// INITIALIZATION
// ======================================================

if (startButton) {
    startButton.addEventListener("click", startGame);
}

createDeviceSelection();

if (pauseButton) {
    pauseButton.style.display = "none";
}

updateDeviceControls();

setupStage();
drawGame();
