// ======================================================
// THE WHISPERING HALL
// FIVE CHAPTERS - PALACE EDITION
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
const gameArea = document.getElementById("game-area");

const WIDTH = 800;
const HEIGHT = 520;
const TILE = 40;
const COLS = 20;
const ROWS = 13;

canvas.width = WIDTH;
canvas.height = HEIGHT;


// ======================================================
// THREE-LANGUAGE INTERFACE (ARABIC / ENGLISH / FRENCH)
// Arabic is the default language and appears first.
// ======================================================

const LANGUAGE_KEY = "whisperingHallLanguage";
const supportedLanguages = ["ar", "en", "fr"];
let currentLanguage = localStorage.getItem(LANGUAGE_KEY) || "ar";
if (!supportedLanguages.includes(currentLanguage)) currentLanguage = "ar";

const translations = {
    "THE WHISPERING HALL": ["القاعة الهامسة", "THE WHISPERING HALL", "LE HALL DES MURMURES"],
    "Five places. Five mysteries. Find the way out before the darkness finds you.": ["خمسة أماكن، خمسة ألغاز. اعثر على طريق الخروج قبل أن يعثر عليك الظلام.", "Five places. Five mysteries. Find the way out before the darkness finds you.", "Cinq lieux, cinq mystères. Trouvez la sortie avant que les ténèbres ne vous trouvent."],
    "ENTER THE HOUSE": ["ادخل القصر", "ENTER THE HOUSE", "ENTRER DANS LE MANOIR"],
    "Ⅱ  PAUSE": ["Ⅱ  إيقاف مؤقت", "Ⅱ  PAUSE", "Ⅱ  PAUSE"],
    "THE HALL IS WAITING": ["القاعة تنتظرك", "THE HALL IS WAITING", "LE HALL VOUS ATTEND"],
    "Your journey is paused.": ["تم إيقاف رحلتك مؤقتاً.", "Your journey is paused.", "Votre aventure est en pause."],
    "CONTINUE EXPLORING": ["مواصلة الاستكشاف", "CONTINUE EXPLORING", "CONTINUER L'EXPLORATION"],
    "GAME SETTINGS": ["إعدادات اللعبة", "GAME SETTINGS", "PARAMÈTRES DU JEU"],
    "RETURN TO TITLE": ["العودة إلى القائمة الرئيسية", "RETURN TO TITLE", "RETOUR AU MENU PRINCIPAL"],
    "MASTER VOLUME": ["مستوى الصوت", "MASTER VOLUME", "VOLUME GÉNÉRAL"],
    "MUTE SOUND": ["كتم الصوت", "MUTE SOUND", "COUPER LE SON"],
    "UNMUTE SOUND": ["تشغيل الصوت", "UNMUTE SOUND", "RÉACTIVER LE SON"],
    "GRAPHICS QUALITY": ["جودة الرسومات", "GRAPHICS QUALITY", "QUALITÉ GRAPHIQUE"],
    "LOW": ["منخفضة", "LOW", "FAIBLE"],
    "MEDIUM": ["متوسطة", "MEDIUM", "MOYENNE"],
    "HIGH": ["عالية", "HIGH", "ÉLEVÉE"],
    "BACK": ["رجوع", "BACK", "RETOUR"],
    "⚙  GAME SETTINGS": ["⚙  إعدادات اللعبة", "⚙  GAME SETTINGS", "⚙  PARAMÈTRES DU JEU"],
    "CHANGE DEVICE": ["تغيير الجهاز", "CHANGE DEVICE", "CHANGER D'APPAREIL"],
    "CHANGE CHARACTER": ["تغيير الشخصية", "CHANGE CHARACTER", "CHANGER DE PERSONNAGE"],
    "CHOOSE YOUR CHARACTER": ["اختر شخصيتك", "CHOOSE YOUR CHARACTER", "CHOISISSEZ VOTRE PERSONNAGE"],
    "ORIGINAL BOY": ["الفتى الأصلي", "ORIGINAL BOY", "GARÇON ORIGINAL"],
    "BLACK-HAIRED GIRL": ["الفتاة ذات الشعر الأسود", "BLACK-HAIRED GIRL", "FILLE AUX CHEVEUX NOIRS"],
    "BLONDE BOY": ["الفتى الأشقر", "BLONDE BOY", "GARÇON BLOND"],
    "BLONDE GIRL": ["الفتاة الشقراء", "BLONDE GIRL", "FILLE BLONDE"],
    "SELECT": ["اختيار", "SELECT", "CHOISIR"],
    "CLOSE": ["إغلاق", "CLOSE", "FERMER"],
    "HOW DO YOU WANT TO PLAY?": ["كيف تريد اللعب؟", "HOW DO YOU WANT TO PLAY?", "COMMENT VOULEZ-VOUS JOUER ?"],
    "Choose your control method. You can change it later.": ["اختر طريقة التحكم. يمكنك تغييرها لاحقاً.", "Choose your control method. You can change it later.", "Choisissez votre mode de commande. Vous pourrez le changer plus tard."],
    "COMPUTER": ["الكمبيوتر", "COMPUTER", "ORDINATEUR"],
    "MOBILE": ["الهاتف", "MOBILE", "MOBILE"],
    "ACTION": ["تفاعل", "ACTION", "ACTION"],
    "THE END": ["النهاية", "THE END", "FIN"],
    "PLAY AGAIN": ["العب مجدداً", "PLAY AGAIN", "REJOUER"],
    "YOU ESCAPED": ["لقد نجوت", "YOU ESCAPED", "VOUS AVEZ SURVÉCU"],
    "IT FOUND YOU": ["لقد عثر عليك", "IT FOUND YOU", "IL VOUS A TROUVÉ"],
    "You escaped this place.": ["لقد نجوت من هذا المكان.", "You escaped this place.", "Vous avez échappé à cet endroit."],
    "The darkness has caught you. Try again...": ["لقد أمسك بك الظلام. حاول مجدداً...", "The darkness has caught you. Try again...", "Les ténèbres vous ont rattrapé. Réessayez..."],
    "TRY AGAIN": ["حاول مجدداً", "TRY AGAIN", "RÉESSAYER"],
    "You escaped the Heart of Darkness. The whispers have finally stopped... for now.": ["لقد نجوت من قلب الظلام. توقفت الهمسات أخيراً... في الوقت الحالي.", "You escaped the Heart of Darkness. The whispers have finally stopped... for now.", "Vous avez échappé au Cœur des ténèbres. Les murmures se sont enfin arrêtés... pour l'instant."],
    "Find three lost pages and escape the abandoned mansion.": ["اعثر على ثلاث صفحات مفقودة واخرج من القصر المهجور.", "Find three lost pages and escape the abandoned mansion.", "Trouvez trois pages perdues et quittez le manoir abandonné."],
    "Find five pages, collect the key and activate the three symbols.": ["اعثر على خمس صفحات، واجمع المفتاح وفعّل الرموز الثلاثة.", "Find five pages, collect the key and activate the three symbols.", "Trouvez cinq pages, récupérez la clé et activez les trois symboles."],
    "Explore the silent hospital. Find the key and solve its mystery.": ["استكشف المستشفى الصامت. اعثر على المفتاح واكشف سره.", "Explore the silent hospital. Find the key and solve its mystery.", "Explorez l'hôpital silencieux. Trouvez la clé et résolvez son mystère."],
    "The forgotten station is changing. Find a way out.": ["المحطة المنسية تتغير. ابحث عن طريق للخروج.", "The forgotten station is changing. Find a way out.", "La gare oubliée change. Trouvez une issue."],
    "The final place. Discover the truth and escape the darkness.": ["المكان الأخير. اكتشف الحقيقة واهرب من الظلام.", "The final place. Discover the truth and escape the darkness.", "Le dernier lieu. Découvrez la vérité et échappez aux ténèbres."],
    "THE ABANDONED MANSION": ["القصر المهجور", "THE ABANDONED MANSION", "LE MANOIR ABANDONNÉ"],
    "THE CURSED LIBRARY": ["المكتبة الملعونة", "THE CURSED LIBRARY", "LA BIBLIOTHÈQUE MAUDITE"],
    "THE SILENT HOSPITAL": ["المستشفى الصامت", "THE SILENT HOSPITAL", "L'HÔPITAL SILENCIEUX"],
    "THE FORGOTTEN STATION": ["المحطة المنسية", "THE FORGOTTEN STATION", "LA GARE OUBLIÉE"],
    "THE HEART OF DARKNESS": ["قلب الظلام", "THE HEART OF DARKNESS", "LE CŒUR DES TÉNÈBRES"],
    "YOU FOUND A LOST PAGE...": ["عثرت على صفحة مفقودة...", "YOU FOUND A LOST PAGE...", "VOUS AVEZ TROUVÉ UNE PAGE PERDUE..."],
    "GET CLOSER TO THE SYMBOL!": ["اقترب أكثر من الرمز!", "GET CLOSER TO THE SYMBOL!", "APPROCHEZ-VOUS DU SYMBOLE !"],
    "THE EXIT SEAL HAS BEEN BROKEN!": ["تم كسر ختم المخرج!", "THE EXIT SEAL HAS BEEN BROKEN!", "LE SCEAU DE LA SORTIE A ÉTÉ BRISÉ !"],
    "A TRAP HAS BLOCKED YOUR WAY!": ["فخّ يسد طريقك!", "A TRAP HAS BLOCKED YOUR WAY!", "UN PIÈGE BLOQUE VOTRE CHEMIN !"],
    "A CURSED SYMBOL HAS SLOWED YOU!": ["رمز ملعون أبطأ حركتك!", "A CURSED SYMBOL HAS SLOWED YOU!", "UN SYMBOLE MAUDIT VOUS A RALENTI !"],
    "DANGER! WATCH YOUR STEP!": ["خطر! انتبه لخطواتك!", "DANGER! WATCH YOUR STEP!", "DANGER ! REGARDEZ OÙ VOUS METTEZ LES PIEDS !"],
    "YOU TRIGGERED A FLOOR TRAP!": ["لقد فعّلت فخاً أرضياً!", "YOU TRIGGERED A FLOOR TRAP!", "VOUS AVEZ DÉCLENCHÉ UN PIÈGE AU SOL !"],
    "PAGES": ["الصفحات", "PAGES", "PAGES"],
    "CHAPTER": ["الفصل", "CHAPTER", "CHAPITRE"],
    "CHAPTER COMPLETED": ["اكتمل الفصل", "CHAPTER COMPLETED", "CHAPITRE TERMINÉ"],
    "ENTER CHAPTER": ["ابدأ الفصل", "ENTER CHAPTER", "ENTRER DANS LE CHAPITRE"],
    "You escaped": ["لقد نجوت من", "You escaped", "Vous avez échappé à"],
    "But the next place is waiting for you...": ["لكن المكان التالي ينتظرك...", "But the next place is waiting for you...", "Mais le prochain lieu vous attend..."],
    "THE EXIT IS NOW OPEN...": ["المخرج أصبح مفتوحاً...", "THE EXIT IS NOW OPEN...", "LA SORTIE EST MAINTENANT OUVERTE..."],
    "THE KEY HAS APPEARED...": ["لقد ظهر المفتاح...", "THE KEY HAS APPEARED...", "LA CLÉ EST APPARUE..."],
    "YOU FOUND THE KEY. FIND THE THREE SYMBOLS.": ["وجدت المفتاح. اعثر على الرموز الثلاثة.", "YOU FOUND THE KEY. FIND THE THREE SYMBOLS.", "VOUS AVEZ TROUVÉ LA CLÉ. TROUVEZ LES TROIS SYMBOLES."],
    "GET CLOSER TO THE SYMBOL!": ["اقترب أكثر من الرمز!", "GET CLOSER TO THE SYMBOL!", "APPROCHEZ-VOUS DU SYMBOLE !"],
    "THE EXIT SEAL HAS BEEN BROKEN!": ["تم كسر ختم المخرج!", "THE EXIT SEAL HAS BEEN BROKEN!", "LE SCEAU DE LA SORTIE A ÉTÉ BRISÉ !"],
    "EXPLORE THE MANSION. FIND THE LOST PAGES.": ["استكشف القصر واعثر على الصفحات المفقودة.", "EXPLORE THE MANSION. FIND THE LOST PAGES.", "EXPLOREZ LE MANOIR ET TROUVEZ LES PAGES PERDUES."],
    "EXPLORE THE PLACE. FIND THE PAGES.": ["استكشف المكان واعثر على الصفحات.", "EXPLORE THE PLACE. FIND THE PAGES.", "EXPLOREZ LES LIEUX ET TROUVEZ LES PAGES."],
    "Five places": ["خمسة أماكن", "Five places", "Cinq lieux"]
};

function languageIndex() {
    return supportedLanguages.indexOf(currentLanguage);
}

function translateUiString(value) {
    const original = String(value);
    for (const [english, versions] of Object.entries(translations)) {
        if (original === english || versions.includes(original)) return versions[languageIndex()];
    }
    let match = original.match(/^PAGES (\d+) \/ (\d+)$/);
    if (match) return currentLanguage === "ar" ? `الصفحات ${match[1]} / ${match[2]}` : currentLanguage === "fr" ? `PAGES ${match[1]} / ${match[2]}` : original;
    match = original.match(/^CHAPTER 0?(\d+) — (.+)$/);
    if (match) {
        const chapterName = translateUiString(match[2]);
        return currentLanguage === "ar" ? `الفصل ${match[1]} — ${chapterName}` : currentLanguage === "fr" ? `CHAPITRE ${match[1]} — ${chapterName}` : `CHAPTER 0${match[1]} — ${chapterName}`;
    }
    match = original.match(/^CHAPTER (\d+) COMPLETED$/);
    if (match) return currentLanguage === "ar" ? `اكتمل الفصل ${match[1]}` : currentLanguage === "fr" ? `CHAPITRE ${match[1]} TERMINÉ` : original;
    match = original.match(/^ENTER CHAPTER (\d+)$/);
    if (match) return currentLanguage === "ar" ? `ابدأ الفصل ${match[1]}` : currentLanguage === "fr" ? `ENTRER DANS LE CHAPITRE ${match[1]}` : original;
    match = original.match(/^SYMBOLS ACTIVATED: (\d+)\/3$/);
    if (match) return currentLanguage === "ar" ? `الرموز المفعّلة: ${match[1]}/3` : currentLanguage === "fr" ? `SYMBOLES ACTIVÉS : ${match[1]}/3` : original;
    if (original.startsWith("You escaped ") && original.includes(". But the next place is waiting for you...")) {
        const place = original.slice("You escaped ".length, original.indexOf(". But the next place"));
        const translatedPlace = translateUiString(place);
        return currentLanguage === "ar" ? `لقد نجوت من ${translatedPlace}. لكن المكان التالي ينتظرك...` : currentLanguage === "fr" ? `Vous avez échappé à ${translatedPlace}. Mais le prochain lieu vous attend...` : original;
    }
    return original;
}

function translateElementTree(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode);
    for (const node of textNodes) {
        const translated = translateUiString(node.nodeValue.trim());
        if (translated !== node.nodeValue.trim()) {
            const leading = node.nodeValue.match(/^\s*/)?.[0] || "";
            const trailing = node.nodeValue.match(/\s*$/)?.[0] || "";
            node.nodeValue = leading + translated + trailing;
        }
    }
    root.querySelectorAll("input[placeholder],button[title],*[aria-label]").forEach(el => {
        for (const attr of ["placeholder", "title", "aria-label"]) {
            if (el.hasAttribute(attr)) el.setAttribute(attr, translateUiString(el.getAttribute(attr)));
        }
    });
}

const languageSelector = document.createElement("select");
languageSelector.id = "languageSelector";
languageSelector.setAttribute("aria-label", "Language");
languageSelector.innerHTML = `
    <option value="ar">العربية</option>
    <option value="en">English</option>
    <option value="fr">Français</option>
`;
languageSelector.value = currentLanguage;
gameArea.appendChild(languageSelector);

const languageStyle = document.createElement("style");
languageStyle.textContent = `
#languageSelector {
    position:absolute; z-index:120; top:12px; right:14px;
    min-width:132px; padding:10px 12px; border-radius:9px;
    color:#eee6d8; background:rgba(18,16,17,.96);
    border:1px solid rgba(210,190,160,.65); font:600 14px Arial,sans-serif;
    cursor:pointer; direction:rtl;
}
#menu, #pauseOverlay, #settingsOverlay, #deviceChoiceOverlay { text-align:center; }
#menu[dir="rtl"], #pauseOverlay[dir="rtl"], #settingsOverlay[dir="rtl"], #deviceChoiceOverlay[dir="rtl"] { direction:rtl; }
#menu[dir="ltr"], #pauseOverlay[dir="ltr"], #settingsOverlay[dir="ltr"], #deviceChoiceOverlay[dir="ltr"] { direction:ltr; }
`;
document.head.appendChild(languageStyle);

function applyLanguage() {
    currentLanguage = languageSelector.value;
    localStorage.setItem(LANGUAGE_KEY, currentLanguage);
    const rtl = currentLanguage === "ar";
    document.documentElement.lang = currentLanguage;
    document.documentElement.dir = rtl ? "rtl" : "ltr";
    [menu, pauseOverlay, settingsOverlay, deviceChoiceOverlay, characterChoiceOverlay].forEach(el => {
        if (el) el.dir = rtl ? "rtl" : "ltr";
    });
    languageSelector.dir = rtl ? "rtl" : "ltr";
    translateElementTree(gameArea);
    updateHUD();
}

languageSelector.addEventListener("change", applyLanguage);
const languageObserver = new MutationObserver(() => translateElementTree(gameArea));
languageObserver.observe(gameArea, { childList: true, subtree: true, characterData: true });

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

// ======================================================
// PALACE MAP GENERATOR
// ======================================================

function createPalaceMap(stage) {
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

    // The palace has large rooms and open halls,
    // not long maze corridors.

    if (stage === 1) {
        // Main hall side rooms
        for (let x = 2; x <= 6; x++) wall(x, 3);
        for (let x = 13; x <= 17; x++) wall(x, 3);

        // Open doorways
        grid[3][4] = ".";
        grid[3][15] = ".";

        // Lower rooms
        for (let x = 2; x <= 5; x++) wall(x, 9);
        for (let x = 14; x <= 17; x++) wall(x, 9);

        grid[9][3] = ".";
        grid[9][16] = ".";

        // Short decorative partitions
        wall(7, 5);
        wall(7, 6);
        wall(12, 5);
        wall(12, 6);
    }

    if (stage === 2) {
        // Library rooms
        for (let x = 2; x < 7; x++) wall(x, 4);
        for (let x = 13; x < 18; x++) wall(x, 4);

        grid[4][4] = ".";
        grid[4][15] = ".";

        for (let x = 3; x < 8; x++) wall(x, 9);
        for (let x = 12; x < 17; x++) wall(x, 9);

        grid[9][5] = ".";
        grid[9][14] = ".";

        wall(9, 3);
        wall(9, 4);
        wall(10, 8);
        wall(10, 9);
    }

    if (stage === 3) {
        // Hospital wards
        for (let x = 2; x <= 5; x++) wall(x, 4);
        for (let x = 14; x <= 17; x++) wall(x, 4);

        grid[4][3] = ".";
        grid[4][16] = ".";

        for (let x = 2; x <= 5; x++) wall(x, 9);
        for (let x = 14; x <= 17; x++) wall(x, 9);

        grid[9][3] = ".";
        grid[9][16] = ".";

        wall(7, 3);
        wall(7, 4);
        wall(12, 8);
        wall(12, 9);
    }

    if (stage === 4) {
        // Station waiting rooms
        for (let x = 2; x <= 6; x++) wall(x, 3);
        for (let x = 13; x <= 17; x++) wall(x, 3);

        grid[3][4] = ".";
        grid[3][15] = ".";

        for (let x = 2; x <= 6; x++) wall(x, 9);
        for (let x = 13; x <= 17; x++) wall(x, 9);

        grid[9][4] = ".";
        grid[9][15] = ".";

        wall(9, 5);
        wall(9, 6);
        wall(10, 5);
        wall(10, 6);
    }

    if (stage === 5) {
        // Final grand hall
        for (let x = 2; x <= 5; x++) wall(x, 3);
        for (let x = 14; x <= 17; x++) wall(x, 3);

        grid[3][3] = ".";
        grid[3][16] = ".";

        for (let x = 2; x <= 5; x++) wall(x, 9);
        for (let x = 14; x <= 17; x++) wall(x, 9);

        grid[9][3] = ".";
        grid[9][16] = ".";

        wall(8, 4);
        wall(8, 5);
        wall(11, 4);
        wall(11, 5);
    }

    grid[1][1] = "P";
    grid[9][18] = "E";

    return grid.map(row => row.join(""));
}

// ======================================================
// STAGE DATA
// ======================================================

const stages = [
    {
        map: createPalaceMap(1),
        pages: [[3, 2], [14, 2], [3, 8]],
        key: null,
        symbols: [],
        traps: [
            { x: 10, y: 5, type: "floor" }
        ],
        monsterSpawn: [17, 11]
    },
    {
        map: createPalaceMap(2),
        pages: [[3, 2], [15, 2], [4, 6], [12, 8], [16, 10]],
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
        map: createPalaceMap(3),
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
        map: createPalaceMap(4),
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
        map: createPalaceMap(5),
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
let collectedPageHistory = [];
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

let graphicsQuality = "high";

// ======================================================
// PLAYER AND MONSTER
// ======================================================

const player = {
    x: 60,
    y: 60,
    radius: 9,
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

const CHARACTER_KEY = "whisperingHallCharacter";
const characterOptions = [
    { id: "original", name: "ORIGINAL BOY", file: "player-sprites.png" },
    { id: "blackGirl", name: "BLACK-HAIRED GIRL", file: "player-sprites-2.png" },
    { id: "blondeBoy", name: "BLONDE BOY", file: "player-sprites-3.png" },
    { id: "blondeGirl", name: "BLONDE GIRL", file: "player-sprites-4.png" }
];
let selectedCharacter = localStorage.getItem(CHARACTER_KEY) || "original";
if (!characterOptions.some(item => item.id === selectedCharacter)) selectedCharacter = "original";
let playerSprite = new Image();

function loadSelectedPlayerSprite() {
    const selected = characterOptions.find(item => item.id === selectedCharacter) || characterOptions[0];
    const nextSprite = new Image();
    nextSprite.onload = () => {
        playerSprite = nextSprite;
        preparePlayerSprite();
        if (!gameRunning) drawGame();
    };
    nextSprite.onerror = () => {
        console.error("Could not load character sprite:", selected.file);
        if (selected.id !== "original") {
            selectedCharacter = "original";
            localStorage.setItem(CHARACTER_KEY, selectedCharacter);
            loadSelectedPlayerSprite();
        }
    };
    nextSprite.src = selected.file;
}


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

loadSelectedPlayerSprite();
monsterSprite.onload = prepareMonsterSprite;

// ======================================================
// AUDIO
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
    oscillator.frequency.setValueAtTime(frequency, now);

    oscillator.frequency.exponentialRampToValueAtTime(
        Math.max(25, frequency * 0.55),
        now + duration
    );

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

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
// INTERFACE STYLE
// ======================================================

const interfaceStyle = document.createElement("style");

interfaceStyle.textContent = `
#game-area {
    position: relative;
}

#pauseButton {
    position: absolute;
    top: 62px;
    right: 14px;
    z-index: 110;
    padding: 11px 19px;
    color: #e8d9c9;
    background: rgba(17,13,13,.94);
    border: 1px solid #9b7564;
    font-family: Georgia,serif;
    font-size: 12px;
    letter-spacing: 2px;
    cursor: pointer;
    display: none;
    transition: .2s;
}

#pauseButton:hover {
    background: #57352f;
    border-color: #d1a18a;
}

#pauseOverlay,
#settingsOverlay {
    position: absolute;
    inset: 0;
    z-index: 30;
    display: none;
    align-items: center;
    justify-content: center;
    background: rgba(5,4,5,.91);
    backdrop-filter: blur(5px);
    color: #eee5d8;
    font-family: Georgia,serif;
}

#pauseOverlay.visible,
#settingsOverlay.visible {
    display: flex;
}

.extra-panel {
    width: min(410px, 88%);
    max-height: 90%;
    overflow-y: auto;
    padding: 32px;
    background:
        linear-gradient(145deg,#211819,#100d10 75%);
    border: 1px solid #805b51;
    box-shadow: 0 0 55px rgba(0,0,0,.85);
    text-align: center;
}

.extra-panel h2 {
    color: #e1c9b7;
    font-family: Georgia,serif;
    font-size: 27px;
    font-weight: normal;
    letter-spacing: 5px;
    margin: 0 0 10px;
}

.extra-panel .panel-line {
    width: 65px;
    height: 2px;
    background: #a74a4d;
    margin: 18px auto 22px;
}

.extra-panel button,
.extra-panel select {
    display: block;
    width: 100%;
    margin-top: 13px;
    padding: 13px;
    color: #e8d9c9;
    background: #261b1b;
    border: 1px solid #76534b;
    font-family: Georgia,serif;
    letter-spacing: 2px;
    cursor: pointer;
    transition: .2s;
}

.extra-panel button:hover {
    background: #57352f;
    border-color: #c08d79;
}

.extra-panel input[type="range"] {
    width: 100%;
    accent-color: #ad5b58;
    cursor: pointer;
}

.extra-panel label {
    display: block;
    text-align: left;
    margin-top: 21px;
    color: #d0b9a8;
    font-size: 12px;
    letter-spacing: 2px;
}

.extra-panel p {
    color: #b5a59b;
    font-size: 13px;
    line-height: 1.7;
}

#volumeValue {
    text-align: center;
    margin: 7px 0;
}

#mainSettingsButton {
    display: block;
    margin: 13px auto 0;
    min-width: 230px;
    padding: 12px 22px;
    color: #cbb7a9;
    background: rgba(20,14,15,.75);
    border: 1px solid #70504b;
    font-family: Georgia,serif;
    font-size: 11px;
    letter-spacing: 3px;
    cursor: pointer;
    transition: .2s;
}

#mainSettingsButton:hover {
    color: #fff0e2;
    background: #3a2525;
    border-color: #b17a6e;
}


#deviceChoiceOverlay {
    position: absolute;
    inset: 0;
    z-index: 100;
    display: none;
    align-items: center;
    justify-content: center;
    background: rgba(5,4,5,.96);
    color: #eee5d8;
    font-family: Georgia,serif;
}
#deviceChoiceOverlay.visible { display: flex; }
.device-choice-panel {
    width: min(520px, 90%);
    padding: 30px 24px;
    text-align: center;
    background: linear-gradient(145deg,#211819,#100d10 75%);
    border: 1px solid #805b51;
    box-shadow: 0 0 55px rgba(0,0,0,.85);
}
.device-choice-panel h2 { font-size: 24px; font-weight: normal; letter-spacing: 3px; }
.device-choice-options { display: flex; gap: 14px; margin-top: 24px; }
.device-choice-options button {
    flex: 1; min-width: 0; padding: 20px 10px; color: #eee5d8;
    background: #261b1b; border: 1px solid #76534b; cursor: pointer;
    font-family: Georgia,serif; letter-spacing: 2px; font-size: 14px;
}
.device-choice-options button:hover { background: #57352f; border-color: #c08d79; }
.device-choice-icon { display:block; font-size: 36px; margin-bottom: 12px; }
#changeDeviceButton {
    display:block; margin: 10px auto 0; padding: 10px 18px;
    color:#cbb7a9; background:rgba(20,14,15,.75); border:1px solid #70504b;
    font-family:Georgia,serif; font-size:10px; letter-spacing:2px; cursor:pointer;
}
#changeCharacterButton {
    display:block; margin:10px auto 0; padding:10px 18px;
    min-width:230px; color:#cbb7a9; background:rgba(20,14,15,.75);
    border:1px solid #70504b; font-family:Georgia,serif;
    font-size:10px; letter-spacing:2px; cursor:pointer;
}
#changeCharacterButton:hover { color:#fff0e2; background:#3a2525; border-color:#b17a6e; }
#characterChoiceOverlay {
    position:absolute; inset:0; z-index:140; display:none; align-items:center;
    justify-content:center; background:rgba(5,4,5,.97); color:#eee5d8;
    font-family:Georgia,serif;
}
#characterChoiceOverlay.visible { display:flex; }
.character-choice-panel {
    width:min(680px,94%); max-height:92%; overflow-y:auto; padding:22px;
    text-align:center; background:linear-gradient(145deg,#211819,#100d10 75%);
    border:1px solid #805b51; box-shadow:0 0 55px rgba(0,0,0,.85);
}
.character-choice-panel h2 { margin:0 0 18px; font-size:22px; font-weight:normal; letter-spacing:3px; }
.character-choice-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:10px; }
.character-choice-card { min-width:0; padding:9px 6px; color:#eee5d8; background:#21191a; border:1px solid #76534b; cursor:pointer; }
.character-choice-card.selected { border:2px solid #d3a27f; background:#49302b; }
.character-choice-card img { display:block; width:100%; height:112px; object-fit:contain; image-rendering:pixelated; background:#090809; }
.character-choice-card span { display:block; margin-top:8px; font-size:10px; line-height:1.4; }
#closeCharacterChoice { margin-top:16px; padding:10px 24px; color:#eee5d8; background:#261b1b; border:1px solid #76534b; cursor:pointer; }
#mobileControls { position:absolute; inset:0; z-index:12; display:none; pointer-events:none; }
#mobileControls.active { display:block; }
#joystickBase {
    position:absolute; left:24px; bottom:24px; width:126px; height:126px;
    border-radius:50%; background:rgba(20,18,18,.42); border:2px solid rgba(230,215,200,.45);
    pointer-events:auto; touch-action:none;
}
#joystickKnob {
    position:absolute; left:50%; top:50%; width:54px; height:54px; margin:-27px 0 0 -27px;
    border-radius:50%; background:rgba(220,205,190,.72); border:2px solid rgba(255,255,255,.65);
}
#mobileActionButton {
    position:absolute; right:28px; bottom:42px; width:76px; height:76px; border-radius:50%;
    color:#fff0e2; background:rgba(100,48,45,.72); border:2px solid rgba(240,210,190,.7);
    font-family:Georgia,serif; font-weight:bold; letter-spacing:1px; pointer-events:auto; touch-action:none;
}
@media (max-width: 700px) {
    #game-area { overflow:hidden; }
    #languageSelector { top:8px; right:8px; min-width:118px; padding:8px 10px; font-size:12px; }
    #pauseButton { top:54px; right:8px; padding:8px 12px; font-size:10px; }
    .device-choice-options { flex-direction:column; }
    .character-choice-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
    .character-choice-card img { height:100px; }
    #joystickBase { width:112px; height:112px; left:14px; bottom:14px; }
    #mobileActionButton { right:18px; bottom:28px; width:68px; height:68px; }
}

.palace-decoration {
    pointer-events: none;
}
`;

document.head.appendChild(interfaceStyle);

// ======================================================
// SETTINGS AND PAUSE ELEMENTS
// ======================================================

const pauseButton = document.createElement("button");
pauseButton.id = "pauseButton";
pauseButton.textContent = "Ⅱ  PAUSE";
gameArea.appendChild(pauseButton);

const pauseOverlay = document.createElement("div");
pauseOverlay.id = "pauseOverlay";

pauseOverlay.innerHTML = `
    <div class="extra-panel">
        <h2>THE HALL IS WAITING</h2>
        <div class="panel-line"></div>
        <p>Your journey is paused.</p>
        <button id="resumeGameButton">CONTINUE EXPLORING</button>
        <button id="pauseSettingsButton">GAME SETTINGS</button>
        <button id="mainMenuButton">RETURN TO TITLE</button>
    </div>
`;

gameArea.appendChild(pauseOverlay);

const settingsOverlay = document.createElement("div");
settingsOverlay.id = "settingsOverlay";

settingsOverlay.innerHTML = `
    <div class="extra-panel">
        <h2>GAME SETTINGS</h2>
        <div class="panel-line"></div>

        <label for="volumeSlider">MASTER VOLUME</label>
        <input
            id="volumeSlider"
            type="range"
            min="0"
            max="100"
            value="80"
        >
        <p id="volumeValue">80%</p>

        <button id="muteButton">MUTE SOUND</button>

        <label for="qualitySelect">GRAPHICS QUALITY</label>
        <select id="qualitySelect">
            <option value="low">LOW</option>
            <option value="medium">MEDIUM</option>
            <option value="high" selected>HIGH</option>
        </select>

        <button id="closeSettingsButton">BACK</button>
    </div>
`;

gameArea.appendChild(settingsOverlay);

// Main menu settings button
const mainSettingsButton = document.createElement("button");
mainSettingsButton.id = "mainSettingsButton";
mainSettingsButton.textContent = "⚙  GAME SETTINGS";

startButton.insertAdjacentElement(
    "afterend",
    mainSettingsButton
);

// ======================================================
// DEVICE SELECTION AND MOBILE CONTROLS
// ======================================================

let selectedDevice = localStorage.getItem("whisperingHallDevice") || "";
let joystickX = 0;
let joystickY = 0;
let joystickPointer = null;

const deviceChoiceOverlay = document.createElement("div");
deviceChoiceOverlay.id = "deviceChoiceOverlay";
deviceChoiceOverlay.innerHTML = `
    <div class="device-choice-panel">
        <h2>HOW DO YOU WANT TO PLAY?</h2>
        <p>Choose your control method. You can change it later.</p>
        <div class="device-choice-options">
            <button id="chooseComputerButton"><span class="device-choice-icon">🖥️</span>COMPUTER</button>
            <button id="chooseMobileButton"><span class="device-choice-icon">📱</span>MOBILE</button>
        </div>
    </div>
`;
gameArea.appendChild(deviceChoiceOverlay);

const changeDeviceButton = document.createElement("button");
changeDeviceButton.id = "changeDeviceButton";
changeDeviceButton.textContent = "CHANGE DEVICE";
mainSettingsButton.insertAdjacentElement("afterend", changeDeviceButton);

const changeCharacterButton = document.createElement("button");
changeCharacterButton.id = "changeCharacterButton";
changeCharacterButton.textContent = "CHANGE CHARACTER";
changeDeviceButton.insertAdjacentElement("afterend", changeCharacterButton);

const characterChoiceOverlay = document.createElement("div");
characterChoiceOverlay.id = "characterChoiceOverlay";
characterChoiceOverlay.innerHTML = `
    <div class="character-choice-panel">
        <h2>CHOOSE YOUR CHARACTER</h2>
        <div class="character-choice-grid" id="characterChoiceGrid"></div>
        <button id="closeCharacterChoice" type="button">CLOSE</button>
    </div>
`;
gameArea.appendChild(characterChoiceOverlay);

const characterChoiceGrid = document.getElementById("characterChoiceGrid");
function renderCharacterChoices() {
    characterChoiceGrid.innerHTML = "";
    for (const character of characterOptions) {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "character-choice-card" + (character.id === selectedCharacter ? " selected" : "");
        const preview = document.createElement("img");
        preview.src = character.file;
        preview.alt = character.name;
        const label = document.createElement("span");
        label.textContent = translateUiString(character.name);
        card.append(preview, label);
        card.addEventListener("click", () => {
            selectedCharacter = character.id;
            localStorage.setItem(CHARACTER_KEY, selectedCharacter);
            loadSelectedPlayerSprite();
            renderCharacterChoices();
            characterChoiceOverlay.classList.remove("visible");
        });
        characterChoiceGrid.appendChild(card);
    }
}
function openCharacterChoices() {
    renderCharacterChoices();
    characterChoiceOverlay.classList.add("visible");
}
changeCharacterButton.addEventListener("click", openCharacterChoices);
document.getElementById("closeCharacterChoice").addEventListener("click", () => {
    characterChoiceOverlay.classList.remove("visible");
});

const mobileControls = document.createElement("div");
mobileControls.id = "mobileControls";
mobileControls.innerHTML = `
    <div id="joystickBase"><div id="joystickKnob"></div></div>
    <button id="mobileActionButton" type="button">ACTION</button>
`;
gameArea.appendChild(mobileControls);

const joystickBase = document.getElementById("joystickBase");
const joystickKnob = document.getElementById("joystickKnob");
const mobileActionButton = document.getElementById("mobileActionButton");

function applyDeviceMode() {
    mobileControls.classList.toggle("active", selectedDevice === "mobile" && gameRunning && !gamePaused && !gameEnded);
    changeDeviceButton.style.display = selectedDevice ? "block" : "none";
}

function chooseDevice(device) {
    selectedDevice = device;
    localStorage.setItem("whisperingHallDevice", device);
    deviceChoiceOverlay.classList.remove("visible");
    resetJoystick();
    applyDeviceMode();
}

function showDeviceChoice() {
    const wasPlaying = gameRunning && !gamePaused;
    if (wasPlaying) pauseGame();
    deviceChoiceOverlay.classList.add("visible");
    mobileControls.classList.remove("active");
}

function resetJoystick() {
    joystickX = 0;
    joystickY = 0;
    joystickPointer = null;
    joystickKnob.style.transform = "translate(0px, 0px)";
    delete keys["w"]; delete keys["a"]; delete keys["s"]; delete keys["d"];
    delete keys["arrowup"]; delete keys["arrowdown"];
    delete keys["arrowleft"]; delete keys["arrowright"];
}

function updateJoystick(event) {
    const rect = joystickBase.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    let dx = event.clientX - centerX;
    let dy = event.clientY - centerY;
    const maxDistance = rect.width * 0.34;
    const distance = Math.hypot(dx, dy);
    if (distance > maxDistance) {
        dx = dx / distance * maxDistance;
        dy = dy / distance * maxDistance;
    }
    joystickX = dx / maxDistance;
    joystickY = dy / maxDistance;
    joystickKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    keys["a"] = joystickX < -0.22;
    keys["d"] = joystickX > 0.22;
    keys["w"] = joystickY < -0.22;
    keys["s"] = joystickY > 0.22;
}

joystickBase.addEventListener("pointerdown", event => {
    if (selectedDevice !== "mobile") return;
    joystickPointer = event.pointerId;
    joystickBase.setPointerCapture(event.pointerId);
    updateJoystick(event);
});
joystickBase.addEventListener("pointermove", event => {
    if (event.pointerId === joystickPointer) updateJoystick(event);
});
function finishJoystick(event) {
    if (event.pointerId === joystickPointer) resetJoystick();
}
joystickBase.addEventListener("pointerup", finishJoystick);
joystickBase.addEventListener("pointercancel", finishJoystick);
mobileActionButton.addEventListener("pointerdown", event => {
    event.preventDefault();
    keys["e"] = true;
});
mobileActionButton.addEventListener("pointerup", () => { keys["e"] = false; });
mobileActionButton.addEventListener("pointercancel", () => { keys["e"] = false; });
mobileActionButton.addEventListener("pointerleave", () => { keys["e"] = false; });

document.getElementById("chooseComputerButton").addEventListener("click", () => chooseDevice("computer"));
document.getElementById("chooseMobileButton").addEventListener("click", () => chooseDevice("mobile"));
changeDeviceButton.addEventListener("click", showDeviceChoice);

if (selectedDevice) {
    deviceChoiceOverlay.classList.remove("visible");
} else {
    deviceChoiceOverlay.classList.add("visible");
}

const volumeSlider = document.getElementById("volumeSlider");
const volumeValue = document.getElementById("volumeValue");
const muteButton = document.getElementById("muteButton");
const qualitySelect = document.getElementById("qualitySelect");

function openSettings() {
    settingsOverlay.classList.add("visible");

    volumeSlider.value = Math.round(savedVolume * 100);
    volumeValue.textContent = `${volumeSlider.value}%`;

    qualitySelect.value = graphicsQuality;

    muteButton.textContent = soundMuted
        ? "UNMUTE SOUND"
        : "MUTE SOUND";
}

function closeSettings() {
    settingsOverlay.classList.remove("visible");
}

volumeSlider.addEventListener("input", () => {
    savedVolume = Number(volumeSlider.value) / 100;
    volumeValue.textContent = `${volumeSlider.value}%`;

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
});

mainSettingsButton.addEventListener("click", openSettings);

document
    .getElementById("pauseSettingsButton")
    .addEventListener("click", openSettings);

document
    .getElementById("closeSettingsButton")
    .addEventListener("click", closeSettings);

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

function isCarpetAtPixel(x, y) {
    // Carpets are floor decorations. If a map wall tile happens to sit
    // underneath a carpet, treat that covered area as walkable floor.
    const carpetsByStage = [
        [
            { x: 280, y: 205, width: 240, height: 110 },
            { x: 340, y: 60, width: 120, height: 70 }
        ],
        [{ x: 250, y: 190, width: 300, height: 100 }],
        [{ x: 300, y: 190, width: 200, height: 100 }],
        [{ x: 260, y: 200, width: 280, height: 80 }],
        [{ x: 240, y: 170, width: 320, height: 150 }]
    ];

    const carpets = carpetsByStage[currentStage] || [];
    return carpets.some(carpet =>
        x >= carpet.x + 2 &&
        x <= carpet.x + carpet.width - 2 &&
        y >= carpet.y + 2 &&
        y <= carpet.y + carpet.height - 2
    );
}

function isWallAtPixel(x, y) {
    const col = Math.floor(x / TILE);
    const row = Math.floor(y / TILE);

    if (
        row < 0 || row >= ROWS ||
        col < 0 || col >= COLS
    ) {
        return true;
    }

    if (isCarpetAtPixel(x, y)) return false;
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
    height,
    flipX = false
) {
    if (!image.complete || !image.naturalWidth) return;

    const index = row * 4 + frame;

    const b = bounds[index] || {
        x: 0,
        y: 0,
        w: fw,
        h: fh
    };

    const maxW = Math.max(1, ...bounds.map(v => v.w));
    const maxH = Math.max(1, ...bounds.map(v => v.h));

    const scale = Math.min(
        width / maxW,
        height / maxH
    );

    const dw = b.w * scale;
    const dh = b.h * scale;

    ctx.save();
    ctx.translate(x, 0);
    if (flipX) ctx.scale(-1, 1);
    ctx.drawImage(
        image,
        (index % 4) * fw + b.x,
        Math.floor(index / 4) * fh + b.y,
        b.w,
        b.h,
        -dw / 2,
        y - dh,
        dw,
        dh
    );
    ctx.restore();
}

// The three new character sheets use this row order:
// row 1 = front/down, row 2 = left profile, row 3 = back/up,
// row 4 = another left-profile animation. They do not contain
// a right-facing profile, so the left profile is mirrored for right.
function getPlayerSpriteFacing() {
    if (selectedCharacter === "original") {
        return { row: directions[player.direction], flipX: false };
    }

    if (player.direction === "down") return { row: 0, flipX: false };
    if (player.direction === "up") return { row: 2, flipX: false };
    if (player.direction === "left") return { row: 1, flipX: false };
    return { row: 1, flipX: true };
}

function drawPlayer() {
    if (
        playerSprite.complete &&
        playerSprite.naturalWidth &&
        playerFrameWidth
    ) {
        const facing = getPlayerSpriteFacing();
        // The black-haired girl has a wider hairstyle and appeared too small
        // beside the other characters, so give only her a slightly larger draw box.
        const characterWidth = selectedCharacter === "blackGirl" ? 40 : 34;
        const characterHeight = selectedCharacter === "blackGirl" ? 48 : 41;

        drawAlignedSprite(
            playerSprite,
            playerFrameWidth,
            playerFrameHeight,
            playerFrameBounds,
            facing.row,
            player.frame,
            player.x,
            player.y + 7,
            characterWidth,
            characterHeight,
            facing.flipX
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
            82,
            94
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
// PALACE FLOOR AND WALLS
// ======================================================

function drawFloor(x, y) {
    const palettes = [
        ["#302a27", "#1b1716"],
        ["#29252c", "#17141a"],
        ["#302b2b", "#1b1719"],
        ["#2d292d", "#19161b"],
        ["#2a202b", "#151019"]
    ];

    const palette = palettes[currentStage];

    ctx.fillStyle = palette[0];
    ctx.fillRect(x, y, TILE, TILE);

    ctx.strokeStyle = "rgba(0,0,0,.3)";
    ctx.strokeRect(x, y, TILE, TILE);

    // Marble floor lines
    ctx.strokeStyle = "rgba(185,160,135,.07)";
    ctx.lineWidth = 1;

    ctx.beginPath();
    ctx.moveTo(x + 5, y + 5);
    ctx.lineTo(x + 35, y + 35);
    ctx.moveTo(x + 35, y + 5);
    ctx.lineTo(x + 5, y + 35);
    ctx.stroke();

    // Small decorative floor squares
    ctx.fillStyle = "rgba(220,190,150,.045)";
    ctx.fillRect(x + 4, y + 4, 32, 32);

    ctx.strokeStyle = "rgba(0,0,0,.3)";
    ctx.strokeRect(x + 9, y + 9, 22, 22);
}

function drawWall(x, y) {
    const colors = [
        ["#211a19", "#49352e"],
        ["#1b1920", "#40333e"],
        ["#211c20", "#493b3d"],
        ["#1d1b21", "#3e3743"],
        ["#1d1420", "#493049"]
    ];

    const c = colors[currentStage];

    ctx.fillStyle = c[0];
    ctx.fillRect(x, y, TILE, TILE);

    ctx.fillStyle = c[1];
    ctx.fillRect(x + 2, y + 2, TILE - 4, TILE - 4);

    ctx.fillStyle = "rgba(0,0,0,.28)";
    ctx.fillRect(x + 4, y + 29, TILE - 8, 5);

    // Wall moulding
    ctx.fillStyle = "rgba(205,165,125,.24)";
    ctx.fillRect(x + 3, y + 4, TILE - 6, 2);
    ctx.fillRect(x + 3, y + 34, TILE - 6, 2);

    ctx.strokeStyle = "rgba(0,0,0,.5)";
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
// PALACE DECORATIONS
// ======================================================

function drawPillar(x, y) {
    ctx.save();

    ctx.fillStyle = "#211a19";
    ctx.fillRect(x + 9, y + 3, 22, 34);

    ctx.fillStyle = "#5a4438";
    ctx.fillRect(x + 12, y + 5, 16, 30);

    ctx.fillStyle = "#94745b";
    ctx.fillRect(x + 7, y + 4, 26, 4);
    ctx.fillRect(x + 7, y + 32, 26, 4);

    ctx.fillStyle = "rgba(220,190,150,.22)";
    ctx.fillRect(x + 13, y + 8, 3, 23);

    ctx.restore();
}

function drawPainting(x, y, variant = 0) {
    ctx.save();

    ctx.fillStyle = "#241714";
    ctx.fillRect(x + 5, y + 3, 30, 34);

    ctx.fillStyle = "#98734e";
    ctx.fillRect(x + 7, y + 5, 26, 30);

    ctx.fillStyle = "#171315";
    ctx.fillRect(x + 10, y + 8, 20, 24);

    if (variant % 3 === 0) {
        ctx.fillStyle = "#4a3030";

        ctx.beginPath();
        ctx.arc(x + 20, y + 17, 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillRect(x + 15, y + 22, 10, 8);
    } else if (variant % 3 === 1) {
        ctx.fillStyle = "#645344";

        ctx.beginPath();
        ctx.moveTo(x + 13, y + 28);
        ctx.lineTo(x + 20, y + 11);
        ctx.lineTo(x + 27, y + 28);
        ctx.fill();
    } else {
        ctx.fillStyle = "#40394a";
        ctx.fillRect(x + 13, y + 11, 14, 17);

        ctx.strokeStyle = "#a38a6d";
        ctx.strokeRect(x + 13, y + 11, 14, 17);
    }

    ctx.strokeStyle = "#b18a5d";
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 6, y + 4, 28, 32);

    ctx.restore();
}

function drawCarpet(x, y, width, height) {
    ctx.save();

    ctx.fillStyle = "#492326";
    ctx.fillRect(x, y, width, height);

    ctx.strokeStyle = "#a17a51";
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 3, y + 3, width - 6, height - 6);

    ctx.strokeStyle = "rgba(205,165,120,.65)";
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 8, y + 8, width - 16, height - 16);

    ctx.fillStyle = "rgba(205,165,120,.55)";

    for (let px = x + 12; px < x + width - 10; px += 18) {
        ctx.fillRect(px, y + 5, 2, 4);
        ctx.fillRect(px, y + height - 9, 2, 4);
    }

    ctx.restore();
}

function drawChandelier(x, y) {
    ctx.save();

    ctx.strokeStyle = "#a58a67";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(x + 20, y);
    ctx.lineTo(x + 20, y + 12);
    ctx.stroke();

    ctx.fillStyle = "#8a704e";
    ctx.fillRect(x + 8, y + 11, 24, 4);

    ctx.strokeStyle = "#a58a67";
    ctx.beginPath();
    ctx.moveTo(x + 10, y + 13);
    ctx.lineTo(x + 5, y + 20);
    ctx.moveTo(x + 30, y + 13);
    ctx.lineTo(x + 35, y + 20);
    ctx.stroke();

    ctx.fillStyle = "#e6c995";

    for (const px of [5, 20, 35]) {
        ctx.beginPath();
        ctx.arc(x + px, y + 21, 3, 0, Math.PI * 2);
        ctx.fill();
    }

    if (graphicsQuality !== "low") {
        const glow = ctx.createRadialGradient(
            x + 20, y + 21, 1,
            x + 20, y + 21, 28
        );

        glow.addColorStop(0, "rgba(255,210,145,.15)");
        glow.addColorStop(1, "rgba(255,210,145,0)");

        ctx.fillStyle = glow;
        ctx.fillRect(x - 10, y - 10, 60, 60);
    }

    ctx.restore();
}

function drawFurniture(x, y, type) {
    ctx.save();

    if (type === "table") {
        ctx.fillStyle = "#302018";
        ctx.fillRect(x + 5, y + 11, 30, 20);

        ctx.fillStyle = "#76523a";
        ctx.fillRect(x + 3, y + 8, 34, 6);

        ctx.fillStyle = "#3b281e";
        ctx.fillRect(x + 8, y + 30, 5, 7);
        ctx.fillRect(x + 27, y + 30, 5, 7);
    }

    if (type === "chair") {
        ctx.fillStyle = "#493027";
        ctx.fillRect(x + 10, y + 9, 20, 22);

        ctx.fillStyle = "#8b6144";
        ctx.fillRect(x + 8, y + 5, 24, 5);

        ctx.fillRect(x + 11, y + 29, 4, 7);
        ctx.fillRect(x + 25, y + 29, 4, 7);
    }

    if (type === "cabinet") {
        ctx.fillStyle = "#38251e";
        ctx.fillRect(x + 5, y + 3, 30, 34);

        ctx.strokeStyle = "#a07b52";
        ctx.strokeRect(x + 8, y + 6, 24, 28);

        ctx.fillStyle = "#9b7955";
        ctx.fillRect(x + 18, y + 17, 3, 3);
    }

    ctx.restore();
}

function drawStageDecorations() {
    // Central palace carpets
    if (currentStage === 0) {
        drawCarpet(280, 205, 240, 110);
        drawCarpet(340, 60, 120, 70);

        drawPainting(80, 40, 0);
        drawPainting(680, 40, 1);
        drawPainting(80, 420, 2);
        drawPainting(680, 420, 0);

        drawFurniture(120, 170, "table");
        drawFurniture(640, 170, "table");
        drawFurniture(120, 330, "chair");
        drawFurniture(640, 330, "chair");
    }

    if (currentStage === 1) {
        drawCarpet(250, 190, 300, 100);

        for (let x = 2; x <= 17; x += 3) {
            drawFurniture(x * TILE, 45, "cabinet");
            drawFurniture(x * TILE, 410, "cabinet");
        }

        drawPainting(80, 150, 1);
        drawPainting(680, 150, 2);
    }

    if (currentStage === 2) {
        drawCarpet(300, 190, 200, 100);

        for (let x = 2; x <= 16; x += 4) {
            drawFurniture(x * TILE, 65, "table");
            drawFurniture(x * TILE, 370, "table");
        }

        drawPainting(80, 40, 2);
        drawPainting(680, 40, 0);
    }

    if (currentStage === 3) {
        drawCarpet(260, 200, 280, 80);

        for (let x = 2; x <= 16; x += 4) {
            drawFurniture(x * TILE, 70, "chair");
            drawFurniture(x * TILE, 370, "chair");
        }

        drawPainting(80, 40, 1);
        drawPainting(680, 40, 2);
    }

    if (currentStage === 4) {
        drawCarpet(240, 170, 320, 150);

        drawPillar(80, 60);
        drawPillar(680, 60);
        drawPillar(80, 390);
        drawPillar(680, 390);

        drawPainting(160, 40, 0);
        drawPainting(600, 40, 1);
        drawPainting(160, 420, 2);
        drawPainting(600, 420, 0);
    }

    // Wall paintings on the outer walls
    for (let x = 2; x < 18; x += 4) {
        if (currentMap[1][x] === "#") {
            drawPainting(x * TILE, 0, x);
        }

        if (currentMap[11][x] === "#") {
            drawPainting(x * TILE, 480, x + 1);
        }
    }

    // Columns around the grand hall
    const columns = [
        [2, 2], [17, 2],
        [2, 10], [17, 10]
    ];

    columns.forEach(([x, y]) => {
        if (currentMap[y][x] !== "#") {
            drawPillar(x * TILE, y * TILE);
        }
    });

    // Chandeliers
    drawChandelier(180, 45);
    drawChandelier(380, 45);
    drawChandelier(580, 45);

    // Candles around the palace
    const candlePositions = [
        [2, 5], [17, 5],
        [5, 10], [14, 10],
        [9, 2], [10, 10]
    ];

    candlePositions.forEach(([x, y]) => {
        if (currentMap[y][x] === "#") return;

        const px = x * TILE;
        const py = y * TILE;

        ctx.fillStyle = "#493326";
        ctx.fillRect(px + 15, py + 23, 10, 12);

        ctx.fillStyle = "#c5a47b";
        ctx.fillRect(px + 18, py + 17, 4, 8);

        ctx.fillStyle = "#f4d8a0";

        ctx.beginPath();
        ctx.ellipse(
            px + 20,
            py + 16,
            3,
            5,
            0,
            0,
            Math.PI * 2
        );
        ctx.fill();

        if (graphicsQuality !== "low") {
            const glow = ctx.createRadialGradient(
                px + 20, py + 16, 1,
                px + 20, py + 16, 32
            );

            glow.addColorStop(0, "rgba(255,210,150,.17)");
            glow.addColorStop(1, "rgba(255,210,150,0)");

            ctx.fillStyle = glow;
            ctx.fillRect(px - 12, py - 16, 64, 64);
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

        const wave = Math.sin(animationTime * 3 + page.x) * 2;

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
            collectedPageHistory.push({ stage: currentStage + 1, page: pages.indexOf(page) + 1 });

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

function checkKey() {
    const data = stages[currentStage];

    if (
        !data.key ||
        keyCollected ||
        collectedPages < pages.length
    ) return;

    const x = data.key[0] * TILE + 20;
    const y = data.key[1] * TILE + 20;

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
}

// ======================================================
// SYMBOLS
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
            ctx.fillStyle = `rgba(130,35,35,${pulse})`;
            ctx.fillRect(x + 5, y + 5, 30, 30);

            ctx.strokeStyle = "#9a4940";
            ctx.strokeRect(x + 5, y + 5, 30, 30);

            ctx.fillStyle = "#d8b7a2";
            ctx.fillRect(x + 18, y + 10, 4, 20);
        }

        if (trap.type === "spikes") {
            ctx.fillStyle = "rgba(90,20,24,0.65)";
            ctx.fillRect(x + 3, y + 4, 34, 32);

            ctx.fillStyle = "#9a8e8c";

            for (let i = 0; i < 4; i++) {
                ctx.beginPath();
                ctx.moveTo(x + 7 + i * 8, y + 31);
                ctx.lineTo(x + 11 + i * 8, y + 10);
                ctx.lineTo(x + 15 + i * 8, y + 31);
                ctx.fill();
            }
        }

        if (trap.type === "magic") {
            ctx.strokeStyle = `rgba(170,65,100,${pulse})`;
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
            ctx.fillRect(x + 4, y + 3, 32, 8);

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

    // Grand exit door
    ctx.fillStyle = unlocked ? "#28452d" : "#291b1a";
    ctx.fillRect(x + 3, y + 1, 34, 38);

    ctx.strokeStyle = unlocked ? "#8cc77d" : "#a17a51";
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 3, y + 1, 34, 38);

    ctx.fillStyle = "#17100f";
    ctx.fillRect(x + 8, y + 6, 24, 32);

    ctx.strokeStyle = "#a17a51";
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 11, y + 9, 18, 26);

    ctx.fillStyle = unlocked ? "#a7d78a" : "#9b4940";

    ctx.beginPath();
    ctx.arc(x + 28, y + 21, 2, 0, Math.PI * 2);
    ctx.fill();

    if (unlocked && graphicsQuality !== "low") {
        ctx.shadowColor = "#9be58c";
        ctx.shadowBlur = 15;
        ctx.strokeStyle = "#b6e9a5";
        ctx.strokeRect(x + 8, y + 5, 24, 32);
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

            let currentKey = key(target.x, target.y);

            while (
                currentKey !== key(start.x, start.y)
            ) {
                const [x, y] = currentKey.split(",").map(Number);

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

            queue.push({ x: nx, y: ny });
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
                monster.direction = vx < 0 ? "left" : "right";
            } else {
                monster.direction = vy < 0 ? "up" : "down";
            }

            const chaseSpeed =
                monster.speed + (distance < 150 ? 5 : 0);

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

    darkness.addColorStop(0, "rgba(0,0,0,0.04)");
    darkness.addColorStop(0.25, "rgba(0,0,0,0.12)");
    darkness.addColorStop(0.50, "rgba(0,0,0,0.38)");
    darkness.addColorStop(0.75, "rgba(0,0,0,0.72)");
    darkness.addColorStop(
        1,
        graphicsQuality === "low"
            ? "rgba(0,0,0,0.91)"
            : "rgba(0,0,0,0.96)"
    );

    ctx.fillStyle = darkness;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // White light around the player
    const whiteLight = ctx.createRadialGradient(
        player.x,
        player.y,
        5,
        player.x,
        player.y,
        radius * 0.78
    );

    whiteLight.addColorStop(0, "rgba(255,255,255,0.23)");
    whiteLight.addColorStop(0.35, "rgba(255,255,255,0.13)");
    whiteLight.addColorStop(0.70, "rgba(255,255,255,0.045)");
    whiteLight.addColorStop(1, "rgba(255,255,255,0)");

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

    const intensity = Math.max(0, 1 - distance / 250);
    const pulse = 0.025 + Math.sin(animationTime * 5) * 0.012;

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

    gradient.addColorStop(0, "rgba(0,0,0,0)");
    gradient.addColorStop(1, "rgba(0,0,0,0.42)");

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

    traps = data.traps.map(trap => ({ ...trap }));

    symbols = data.symbols.map(([x, y]) => ({
        x,
        y,
        activated: false
    }));

    collectedPages = 0;
    keyCollected = false;
    symbolProgress = 0;

    monster.x = data.monsterSpawn[0] * TILE + 20;
    monster.y = data.monsterSpawn[1] * TILE + 20;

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
            ? "EXPLORE THE MANSION. FIND THE LOST PAGES."
            : "EXPLORE THE PLACE. FIND THE PAGES."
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
            `CHAPTER ${currentStage + 1} COMPLETED`;

        menuText.textContent =
            `You escaped ${stageNames[currentStage]}. But the next place is waiting for you...`;

        startButton.textContent =
            `ENTER CHAPTER ${currentStage + 2}`;
    } else {
        transitionPending = false;
        menu.classList.add("hidden");
        pauseButton.style.display = "none";
        if (typeof window.startFinal3DStage === "function") {
            window.startFinal3DStage({ paperCount: collectedPageHistory.length });
        } else {
            menu.classList.remove("hidden");
            menuTitle.textContent = "CHAPTER 6 UNAVAILABLE";
            menuText.textContent = "The 3D final chapter could not load. Check the Three.js and final-stage.js scripts.";
            startButton.textContent = "RETURN TO MENU";
        }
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
    checkKey();
    updateSymbols();
    updateTraps(dt);
    updateMonster(dt);
    checkExit();
}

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
    mobileControls.classList.remove("active");
}

function resumeGame() {
    if (!gamePaused) return;

    gamePaused = false;
    gameRunning = true;

    pauseOverlay.classList.remove("visible");
    settingsOverlay.classList.remove("visible");

    interactionWasDown = false;
    lastTime = performance.now();
    applyDeviceMode();
}

pauseButton.addEventListener("click", pauseGame);

document
    .getElementById("resumeGameButton")
    .addEventListener("click", resumeGame);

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
    applyDeviceMode();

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

    if (!transitionPending && currentStage === 0) collectedPageHistory = [];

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
// MAIN MENU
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

        menuTitle.textContent = "THE WHISPERING HALL";

        menuText.textContent =
            "Five places. Five mysteries. Find the way out before the darkness finds you.";

        startButton.textContent = "ENTER THE HOUSE";

        pauseButton.style.display = "none";
        mobileControls.classList.remove("active");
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
// INITIALIZE
// ======================================================

menuTitle.textContent = "THE WHISPERING HALL";

menuText.textContent =
    "Five places. Five mysteries. Find the way out before the darkness finds you.";

startButton.textContent = "ENTER THE HOUSE";

pauseButton.style.display = "none";

setupStage();
drawGame();
applyDeviceMode();
applyLanguage();

requestAnimationFrame(gameLoop);



