
// ==================================================
// LITTLE BARK: THOR'S BACKYARD
// HCDE 439 Final Project
// Grace Zhang
//
// Features:
// - Left-handed and right-handed controller modes
// - Reversed potentiometer
// - High-resolution text
// - Three difficulty modes
// - Arduino physical controller
// ==================================================


// ==================================================
// 1. GAME SETUP
// ==================================================

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Logical game screen dimensions
const VIEW_WIDTH = 320;
const VIEW_HEIGHT = 200;

// Higher resolution for clear text
const RENDER_SCALE = 4;

canvas.width = VIEW_WIDTH * RENDER_SCALE;
canvas.height = VIEW_HEIGHT * RENDER_SCALE;

ctx.scale(RENDER_SCALE, RENDER_SCALE);
ctx.imageSmoothingEnabled = false;

canvas.style.imageRendering = "auto";

// Complete world dimensions
const WORLD_WIDTH = 960;
const WORLD_HEIGHT = 600;

// HTML elements
const startButton = document.getElementById("startButton");
const connectButton = document.getElementById("connectButton");
const connectionStatus = document.getElementById("connectionStatus");

// Game states
let gameState = "title";

let sceneStart = 0;
let lastTime = 0;
let gameStartTime = 0;
let finalTime = 0;

let endReason = "";

// Game color palette
const colors = {
    grass: "#91B967",
    darkGrass: "#83AA5C",
    lightGrass: "#A3C779",
    forest: "#729953",
    wood: "#C29B69",
    darkWood: "#65472F",
    cream: "#F5EDD8",
    gold: "#EFC76B",
    darkGreen: "#304C32",
    red: "#D56B4E",
    water: "#79B7C5"
};


// ==================================================
// 2. CONTROLLER ORIENTATION
// ==================================================

// Left-handed mode is the original controller setup.
let handedness = "left";

// Currently highlighted orientation option
let selectedHand = 0;

// Controller orientation options
const handOptions = [
    {
        name: "LEFT-HANDED",
        value: "left",
        description: "Joystick on the left"
    },
    {
        name: "RIGHT-HANDED",
        value: "right",
        description: "Joystick on the right"
    }
];

// Determines where to go after orientation selection.
let orientationNext = "intro";

// Prevent repeated menu movement
let menuJoystickReady = false;


// ==================================================
// 3. DIFFICULTY MODES
// ==================================================

const modes = [
    {
        name: "COZY MODE",
        description: "A relaxing backyard adventure",
        color: "#476638",

        targetScore: 200,
        squirrelCount: 10,
        beeCount: 5,
        enemySpeed: 1,

        itemCount: 43,
        heartChance: 0.05,
        goldenChance: 0.05,

        damageCooldown: 1500,
        timeLimit: 0,

        chaseRange: 0,
        progressiveDifficulty: false
    },
    {
        name: "ADVENTURE MODE",
        description: "A little more trouble awaits",
        color: "#896325",

        targetScore: 350,
        squirrelCount: 18,
        beeCount: 8,
        enemySpeed: 1.3,

        itemCount: 35,
        heartChance: 0.03,
        goldenChance: 0.03,

        damageCooldown: 1000,
        timeLimit: 0,

        chaseRange: 65,
        progressiveDifficulty: false
    },
    {
        name: "ULTIMATE MODE",
        description: "Survive the backyard chaos!",
        color: "#A64035",

        targetScore: 500,
        squirrelCount: 25,
        beeCount: 12,
        enemySpeed: 1.7,

        itemCount: 25,
        heartChance: 0.01,
        goldenChance: 0.02,

        damageCooldown: 750,
        timeLimit: 120,

        chaseRange: 140,
        progressiveDifficulty: true
    }
];

let selectedMode = 0;
let difficulty = modes[0];


// ==================================================
// 4. THOR'S PIXEL ART
// ==================================================

const thorSprite = [
    "..KK....KK..............",
    "..KHK..KHK........KKKK..",
    "...KHK.KBK.......KHHHBK.",
    "...KHHKHBK........KKHBK.",
    "...KBBBBBK.........KHBK.",
    "...KBBBBBKKKKKKKKKKKBBK.",
    "...KBKBBKHHHHHHHHHHBBK..",
    "...KBKBBKBBBBBBBBBBBBK..",
    "..KBBBBBBBBBBBBBBBBBBK..",
    "..KNNBBBBBBBBBBBBBBBBK..",
    "..KNNBBBBBBBBBBBBBBBBK..",
    "...KKKKBBBBBGGGGGBBBK...",
    ".......KBBKGGGGGKBBK....",
    ".......KBBKKKKKKKBBK....",
    ".......KGBK.KGK.KGBK....",
    ".......KGGK.KGK.KGGK....",
    ".......KKKK.KKK.KKKK...."
];

const thorColors = {
    K: "#302A2C",
    B: "#50484D",
    H: "#74676B",
    G: "#DEA568",
    N: "#493035"
};


// ==================================================
// 5. ENEMY PIXEL ART
// ==================================================

const squirrelSprite = [
    "........KKKK....",
    ".......KTTTTK...",
    "......KTTHTTTK..",
    "..KK..KTHTTTTK..",
    ".KTTK.KTTTTTK...",
    ".KTEKKKTTTTK....",
    ".KTTTKKTTTK.....",
    "..KTTTTTTTK.....",
    "...KTTWWTK......",
    "...KTTWWTK......",
    "...KKK.KKK......"
];

const squirrelColors = {
    K: "#503329",
    T: "#BB7950",
    H: "#D89A65",
    W: "#EAC39A",
    E: "#211C19"
};

const beeSprite = [
    "...WW.WW....",
    "..WWWWWWW...",
    "....KKKK....",
    "..KKYYYYKK..",
    ".KYKKYYKKYK.",
    ".KYKKYYKKYK.",
    "..KKYYYYKK..",
    "....KKKK...."
];

const beeColors = {
    K: "#4C392B",
    Y: "#F4CC58",
    W: "#EAF4ED"
};


// ==================================================
// 6. GAME VARIABLES
// ==================================================

const player = {
    x: 480,
    y: 300,
    speed: 90,

    facingLeft: true,
    moving: false,

    lives: 3,
    score: 0,

    barkPower: 50,
    lastBark: -10000,
    barkCooldown: 0,

    lastDamage: -10000
};

const camera = {
    x: 320,
    y: 200
};

let collectibles = [];
let enemies = [];
let particles = [];
let barkWaves = [];

const keys = {};

const pond = {
    x: 750,
    y: 450,
    radiusX: 120,
    radiusY: 85
};

const trees = [];
const flowers = [];
const bushes = [];
const mushrooms = [];
const grassDetails = [];
const stones = [];


// ==================================================
// 7. ARDUINO VARIABLES
// ==================================================

let serialPort = null;
let serialReader = null;
let serialWriter = null;

let controllerConnected = false;
let connecting = false;
let closing = false;

let serialBuffer = "";
let heartbeatTimer = null;

let lastControllerData = 0;
let previousButton = null;

let serialQueue = Promise.resolve();

// Joystick center calibration
const centerX = 512;
const centerY = 512;

const invertX = false;
const invertY = false;

// Ignore small joystick movements near the center
const deadZone = 80;

const controller = {
    x: 512,
    y: 512,
    button: 1,
    pot: 512
};


// ==================================================
// 8. HELPER FUNCTIONS
// ==================================================

function random(min, max) {
    return Math.random() * (max - min) + min;
}

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

function distance(x1, y1, x2, y2) {
    return Math.hypot(x2 - x1, y2 - y1);
}

// Draw pixel-art rectangles
function pixel(x, y, w, h, color) {

    ctx.fillStyle = color;

    ctx.fillRect(
        Math.round(x),
        Math.round(y),
        Math.round(w),
        Math.round(h)
    );
}

// Draw high-resolution text
function drawText(
    text,
    x,
    y,
    size,
    color,
    weight = 600
) {

    ctx.save();

    ctx.fillStyle = color;

    ctx.font =
        `${weight} ${size}px "Courier New", monospace`;

    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";

    ctx.fillText(text, x, y);

    ctx.restore();
}

// Draw retro-style headings
function drawHeading(text, x, y, size, color) {

    ctx.save();

    ctx.fillStyle = color;

    ctx.font =
        `${size}px "Press Start 2P", monospace`;

    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";

    ctx.fillText(text, x, y);

    ctx.restore();
}

// Draw multiple rectangles
function drawPixels(x, y, parts) {

    for (const [dx, dy, w, h, color] of parts) {

        pixel(x + dx, y + dy, w, h, color);
    }
}

// Draw a pixel-art sprite
function drawSprite(
    sprite,
    palette,
    x,
    y,
    scale = 1,
    flip = false
) {

    ctx.save();

    ctx.translate(
        Math.round(x),
        Math.round(y)
    );

    if (flip) {

        const width = Math.max(
            ...sprite.map(row => row.length)
        );

        ctx.translate(width * scale, 0);
        ctx.scale(-1, 1);
    }

    for (let row = 0; row < sprite.length; row++) {

        for (let col = 0; col < sprite[row].length; col++) {

            const p = sprite[row][col];

            if (p !== ".") {

                pixel(
                    col * scale,
                    row * scale,
                    scale,
                    scale,
                    palette[p]
                );
            }
        }
    }

    ctx.restore();
}

function drawThor(x, y, scale = 1, facingLeft = true) {

    drawSprite(
        thorSprite,
        thorColors,
        x,
        y,
        scale,
        !facingLeft
    );
}

function drawSquirrel(x, y, scale = 1, facingLeft = true) {

    drawSprite(
        squirrelSprite,
        squirrelColors,
        x,
        y,
        scale,
        !facingLeft
    );
}

function drawBee(x, y) {

    drawSprite(
        beeSprite,
        beeColors,
        x,
        y
    );
}


// ==================================================
// 9. ENVIRONMENT PIXEL ART
// ==================================================

function drawTree(x, y) {

    drawPixels(x, y, [
        [2, 36, 44, 8, "#628944"],

        [17, 21, 12, 22, "#4C392B"],
        [20, 21, 6, 20, "#A8794A"],
        [20, 27, 2, 13, "#C49A65"],

        [10, 0, 24, 38, "#304C32"],
        [3, 5, 39, 28, "#304C32"],
        [0, 13, 48, 15, "#304C32"],

        [12, 3, 20, 29, "#4D7940"],
        [6, 8, 34, 21, "#4D7940"],
        [4, 15, 40, 11, "#4D7940"],

        [13, 5, 16, 19, "#7DA651"],
        [8, 12, 27, 9, "#7DA651"],
        [16, 8, 10, 4, "#9ABE68"],

        [30, 16, 5, 4, "#628E47"],
        [12, 25, 6, 3, "#628E47"]
    ]);
}

function drawPineTree(x, y) {

    drawPixels(x, y, [
        [2, 39, 31, 6, "#53753F"],

        [14, 28, 8, 16, "#65472F"],

        [15, 0, 6, 8, "#304C32"],
        [10, 7, 16, 10, "#304C32"],
        [5, 15, 26, 12, "#304C32"],
        [0, 25, 36, 14, "#304C32"],

        [16, 3, 4, 7, "#527D42"],
        [11, 9, 14, 9, "#527D42"],
        [7, 17, 22, 10, "#527D42"],
        [3, 27, 30, 9, "#527D42"],

        [13, 11, 5, 7, "#80A75A"],
        [9, 20, 7, 6, "#80A75A"],
        [6, 29, 9, 5, "#80A75A"]
    ]);
}

function drawFlower(x, y, color = "#F2A4AC") {

    drawPixels(x, y, [
        [3, 5, 2, 9, "#375C36"],
        [0, 9, 5, 3, "#527D3D"],

        [2, 0, 4, 8, "#70514B"],
        [0, 2, 8, 4, "#70514B"],

        [2, 1, 4, 6, color],
        [1, 3, 6, 2, color],

        [3, 3, 2, 2, "#F7D36C"]
    ]);
}

function drawBush(x, y) {

    drawPixels(x, y, [
        [2, 15, 25, 4, "#628944"],

        [5, 0, 17, 18, "#304C32"],
        [0, 5, 28, 10, "#304C32"],

        [6, 2, 15, 14, "#4D7940"],
        [2, 6, 24, 7, "#4D7940"],

        [5, 5, 9, 5, "#7DA651"],
        [13, 3, 6, 4, "#9ABE68"],

        [8, 11, 3, 3, "#D56B4E"],
        [19, 8, 3, 3, "#D56B4E"]
    ]);
}

function drawMushroom(x, y) {

    drawPixels(x, y, [
        [5, 8, 6, 7, "#6A4935"],
        [7, 8, 3, 5, "#F4DBAD"],

        [4, 0, 8, 9, "#753E32"],
        [0, 3, 16, 6, "#753E32"],

        [4, 2, 8, 5, "#D56B4E"],
        [2, 4, 12, 3, "#D56B4E"],

        [5, 3, 2, 2, "#F6D7A2"],
        [10, 5, 2, 2, "#F6D7A2"]
    ]);
}

function drawStone(x, y) {

    drawPixels(x, y, [
        [4, 0, 20, 17, "#747D65"],
        [0, 4, 29, 9, "#747D65"],

        [5, 2, 18, 12, "#BDC0A0"],
        [3, 5, 23, 7, "#BDC0A0"],

        [6, 3, 14, 3, "#D7D9BD"],
        [8, 12, 14, 2, "#9A9F83"]
    ]);
}

function drawGrass(x, y) {

    drawPixels(x, y, [
        [0, 3, 2, 4, "#739A50"],
        [3, 0, 2, 7, "#739A50"],
        [6, 2, 2, 5, "#739A50"]
    ]);
}


// ==================================================
// 10. POND
// ==================================================

function insidePond(x, y, margin = 0) {

    const dx =
        (x - pond.x) / (pond.radiusX + margin);

    const dy =
        (y - pond.y) / (pond.radiusY + margin);

    return dx * dx + dy * dy < 1;
}

function pixelEllipse(x, y, rx, ry, color) {

    for (let dy = -ry; dy <= ry; dy += 3) {

        const width = rx * Math.sqrt(
            Math.max(0, 1 - dy * dy / (ry * ry))
        );

        pixel(
            x - width,
            y + dy,
            width * 2,
            3,
            color
        );
    }
}

function drawLilyPad(x, y) {

    drawPixels(x, y, [
        [3, 0, 12, 14, "#416C46"],
        [0, 3, 18, 8, "#416C46"],

        [4, 2, 10, 10, "#77A65A"],
        [2, 4, 14, 6, "#77A65A"],

        [11, 0, 5, 5, "#79B7C5"],
        [5, 4, 4, 4, "#A9CD85"]
    ]);
}

function drawPond() {

    // Shoreline
    pixelEllipse(
        pond.x, pond.y,
        pond.radiusX + 8,
        pond.radiusY + 8,
        "#557E59"
    );

    pixelEllipse(
        pond.x, pond.y,
        pond.radiusX + 4,
        pond.radiusY + 4,
        "#C4BA87"
    );

    // Water
    pixelEllipse(
        pond.x, pond.y,
        pond.radiusX,
        pond.radiusY,
        colors.water
    );

    pixelEllipse(
        pond.x + 5,
        pond.y + 5,
        pond.radiusX - 15,
        pond.radiusY - 13,
        "#68A5B8"
    );

    // Moving water ripples
    for (let i = 0; i < 15; i++) {

        const x =
            pond.x - 85 + (i * 37) % 170;

        const y =
            pond.y - 55 + (i * 29) % 110;

        const movement =
            Math.sin(Date.now() / 500 + i) * 4;

        if (insidePond(x + movement, y, -12)) {

            pixel(
                x + movement,
                y,
                10,
                2,
                "#B9DDE0"
            );

            pixel(
                x + movement + 4,
                y + 3,
                5,
                1,
                "#97CFD5"
            );
        }
    }

    // Lily pads
    drawLilyPad(700, 422);
    drawLilyPad(794, 470);
    drawLilyPad(750, 493);
    drawLilyPad(810, 410);

    // Grass along the shoreline
    for (let i = 0; i < 12; i++) {

        const angle = i * Math.PI / 6;

        const x = pond.x +
            Math.cos(angle) * (pond.radiusX + 10);

        const y = pond.y +
            Math.sin(angle) * (pond.radiusY + 10);

        drawGrass(x, y);
    }
}


// ==================================================
// 11. WORLD GENERATION
// ==================================================

function generateWorld() {

    trees.length = 0;
    flowers.length = 0;
    bushes.length = 0;
    mushrooms.length = 0;
    grassDetails.length = 0;
    stones.length = 0;

    // Grass texture
    for (let i = 0; i < 1800; i++) {

        grassDetails.push({
            x: random(0, WORLD_WIDTH),
            y: random(0, WORLD_HEIGHT),

            color: i % 2 === 0
                ? colors.darkGrass
                : colors.lightGrass
        });
    }

    // Forest trees
    for (let i = 0; i < 55; i++) {

        trees.push({
            x: random(20, WORLD_WIDTH - 65),
            y: random(25, 175),

            type: i % 2 === 0
                ? "pine"
                : "normal"
        });
    }

    // Yard trees
    for (let i = 0; i < 20; i++) {

        const x = random(25, WORLD_WIDTH - 70);
        const y = random(200, WORLD_HEIGHT - 70);

        // Keep Thor's starting area clear
        if (
            distance(
                x + 24,
                y + 38,
                480,
                300
            ) < 110
        ) {
            continue;
        }

        if (insidePond(x + 24, y + 30, 45)) {
            continue;
        }

        trees.push({
            x,
            y,
            type: "normal"
        });
    }

    const flowerColors = [
        "#F2A4AC",
        "#F7D36C",
        "#F5EDD8",
        "#BBABD8"
    ];

    // Flowers
    for (let i = 0; i < 100; i++) {

        const x = random(25, WORLD_WIDTH - 25);
        const y = random(200, WORLD_HEIGHT - 25);

        if (!insidePond(x, y, 12)) {

            flowers.push({
                x,
                y,
                color: flowerColors[i % 4]
            });
        }
    }

    // Bushes
    for (let i = 0; i < 30; i++) {

        const x = random(20, WORLD_WIDTH - 40);
        const y = random(30, WORLD_HEIGHT - 40);

        if (!insidePond(x + 14, y + 9, 25)) {

            bushes.push({ x, y });
        }
    }

    // Forest mushrooms
    for (let i = 0; i < 35; i++) {

        mushrooms.push({
            x: random(25, WORLD_WIDTH - 25),
            y: random(30, 220)
        });
    }

    // Stepping-stone path
    for (let i = 0; i < 10; i++) {

        stones.push({
            x: 465 + i % 2 * 12,
            y: 225 + i * 27
        });
    }

    trees.sort((a, b) => a.y - b.y);
}


// ==================================================
// 12. WORLD DRAWING
// ==================================================

function drawWorldFence() {

    // Horizontal fences
    for (const y of [0, WORLD_HEIGHT - 23]) {

        pixel(
            0, y + 5,
            WORLD_WIDTH, 15,
            "#58402E"
        );

        pixel(
            0, y + 7,
            WORLD_WIDTH, 5,
            "#C29B69"
        );

        pixel(
            0, y + 15,
            WORLD_WIDTH, 3,
            "#977043"
        );

        for (let x = 0; x < WORLD_WIDTH; x += 21) {

            drawPixels(x, y, [
                [0, 0, 9, 23, "#58402E"],
                [2, 2, 5, 19, "#B88A53"],
                [2, 2, 2, 19, "#DFB67E"]
            ]);
        }
    }

    // Vertical fences
    for (const x of [0, WORLD_WIDTH - 10]) {

        pixel(x, 0, 10, WORLD_HEIGHT, "#58402E");

        pixel(x + 2, 0, 6, WORLD_HEIGHT, "#B88A53");

        for (let y = 0; y < WORLD_HEIGHT; y += 23) {

            pixel(x, y, 10, 6, "#65472F");

            pixel(x + 2, y, 6, 3, "#DFB67E");
        }
    }
}

function drawWorldGround() {

    // Grass
    pixel(
        0, 0,
        WORLD_WIDTH,
        WORLD_HEIGHT,
        colors.grass
    );

    // Forest
    pixel(
        0, 0,
        WORLD_WIDTH,
        195,
        colors.forest
    );

    // Uneven forest edge
    for (let i = 0; i < 48; i++) {

        pixel(
            i * 20,
            185,
            20,
            10 + (i * 13) % 24,
            colors.forest
        );
    }

    for (const grass of grassDetails) {

        pixel(
            grass.x,
            grass.y,
            3,
            2,
            grass.color
        );
    }

    for (const stone of stones) {

        drawStone(stone.x, stone.y);
    }

    drawPond();

    for (const flower of flowers) {

        drawFlower(
            flower.x,
            flower.y,
            flower.color
        );
    }

    for (const mushroom of mushrooms) {

        drawMushroom(
            mushroom.x,
            mushroom.y
        );
    }

    for (const bush of bushes) {

        drawBush(bush.x, bush.y);
    }

    drawWorldFence();
}

function drawWorld() {

    drawWorldGround();

    for (const tree of trees) {

        if (tree.type === "pine") {

            drawPineTree(tree.x, tree.y);

        } else {

            drawTree(tree.x, tree.y);
        }
    }
}

function drawWorldView(x, y) {

    ctx.save();

    ctx.translate(
        -Math.round(x),
        -Math.round(y)
    );

    drawWorld();

    ctx.restore();
}


// ==================================================
// 13. COLLECTIBLE PIXEL ART
// ==================================================

function drawBone(x, y, golden = false) {

    const boneColor = golden
        ? "#F5D05A"
        : "#FFF1CE";

    const outline = golden
        ? "#A57934"
        : "#806448";

    drawPixels(x, y, [
        [0, 0, 5, 9, outline],
        [12, 0, 5, 9, outline],
        [3, 2, 11, 5, outline],

        [1, 1, 3, 7, boneColor],
        [13, 1, 3, 7, boneColor],
        [4, 3, 9, 3, boneColor]
    ]);

    if (golden) {

        pixel(x + 7, y - 2, 2, 2, "#FFF5D8");
    }
}

function drawTreat(x, y) {

    drawPixels(x, y, [
        [3, 0, 9, 3, "#65472F"],
        [0, 3, 15, 7, "#65472F"],
        [3, 10, 9, 3, "#65472F"],

        [3, 2, 9, 9, "#C38A57"],
        [2, 4, 11, 5, "#C38A57"],

        [4, 4, 2, 2, "#E6B680"],
        [9, 7, 2, 2, "#996338"]
    ]);
}

function drawBall(x, y) {

    drawPixels(x, y, [
        [3, 0, 8, 14, "#526B35"],
        [0, 3, 14, 8, "#526B35"],

        [3, 2, 8, 10, "#C9D955"],
        [2, 4, 10, 6, "#C9D955"],

        [4, 2, 2, 4, "#F7F4CE"],
        [6, 6, 2, 3, "#F7F4CE"],
        [8, 9, 2, 3, "#F7F4CE"]
    ]);
}

function drawHeart(x, y, color = "#E26F65") {

    drawPixels(x, y, [
        [2, 0, 4, 2, color],
        [8, 0, 4, 2, color],
        [0, 2, 14, 5, color],
        [2, 7, 10, 2, color],
        [4, 9, 6, 2, color],
        [6, 11, 2, 2, color]
    ]);
}


// ==================================================
// 14. COLLECTIBLE GENERATION
// ==================================================

function getRandomLandPosition() {

    for (let attempt = 0; attempt < 150; attempt++) {

        const x = random(30, WORLD_WIDTH - 30);
        const y = random(35, WORLD_HEIGHT - 35);

        // Avoid water
        if (insidePond(x, y, 15)) {
            continue;
        }

        // Avoid spawning directly on Thor
        if (distance(x, y, player.x, player.y) < 30) {
            continue;
        }

        // Avoid tree trunks
        const blocked = trees.some(tree =>
            distance(
                x,
                y,
                tree.x + 22,
                tree.y + 35
            ) < 20
        );

        // Avoid overlapping items
        const overlapping = collectibles.some(item =>
            distance(
                x,
                y,
                item.x,
                item.y
            ) < 20
        );

        if (!blocked && !overlapping) {

            return { x, y };
        }
    }

    // Find an available fallback position
    for (let y = 245; y <= 550; y += 20) {

        for (let x = 40; x <= 920; x += 20) {

            if (
                canMoveTo(x, y) &&
                !insidePond(x, y, 15) &&
                distance(x, y, player.x, player.y) >= 30 &&
                !collectibles.some(item =>
                    distance(x, y, item.x, item.y) < 20
                )
            ) {

                return { x, y };
            }
        }
    }

    return null;
}

function spawnCollectible() {

    const position = getRandomLandPosition();

    if (!position) {
        return;
    }

    const chance = Math.random();

    let type;
    let value;

    // Healing items
    if (chance < difficulty.heartChance) {

        type = "heart";
        value = 0;

    } else if (
        chance <
        difficulty.heartChance + difficulty.goldenChance
    ) {

        type = "golden";
        value = 50;

    } else {

        const normalChance = Math.random();

        if (normalChance < 0.50) {

            type = "bone";
            value = 10;

        } else if (normalChance < 0.78) {

            type = "treat";
            value = 20;

        } else {

            type = "ball";
            value = 15;
        }
    }

    collectibles.push({
        x: position.x,
        y: position.y,
        type,
        value,
        phase: random(0, Math.PI * 2)
    });
}

function drawCollectibles() {

    for (const item of collectibles) {

        const bounce = Math.sin(
            Date.now() / 250 + item.phase
        ) * 2;

        const x = item.x - 7;
        const y = item.y - 7 + bounce;

        // Item shadow
        pixel(
            item.x - 6,
            item.y + 7,
            12,
            3,
            "#739A50"
        );

        if (item.type === "bone") {
            drawBone(x, y);
        }

        if (item.type === "golden") {
            drawBone(x, y, true);
        }

        if (item.type === "treat") {
            drawTreat(x, y);
        }

        if (item.type === "ball") {
            drawBall(x, y);
        }

        if (item.type === "heart") {
            drawHeart(x, y);
        }
    }
}


// ==================================================
// 15. TIMER AND DIFFICULTY
// ==================================================

function getElapsedTime() {

    return Math.max(
        0,
        (Date.now() - gameStartTime) / 1000
    );
}

function getRemainingTime() {

    if (difficulty.timeLimit === 0) {
        return Infinity;
    }

    return Math.max(
        0,
        difficulty.timeLimit - getElapsedTime()
    );
}

function formatTime(seconds) {

    const total = Math.max(
        0,
        Math.ceil(seconds)
    );

    const minutes = Math.floor(total / 60);
    const remaining = total % 60;

    return minutes + ":" +
        String(remaining).padStart(2, "0");
}

// Ultimate Mode gets harder every 30 seconds
function getDifficultyMultiplier() {

    if (!difficulty.progressiveDifficulty) {

        return difficulty.enemySpeed;
    }

    const stage = Math.floor(
        getElapsedTime() / 30
    );

    return difficulty.enemySpeed *
        (1 + stage * 0.10);
}


// ==================================================
// 16. ENEMY GENERATION
// ==================================================

function spawnEnemies() {

    enemies = [];

    // Squirrels
    for (
        let i = 0;
        i < difficulty.squirrelCount;
        i++
    ) {

        let x;
        let y;

        // Find a suitable starting position
        for (let attempt = 0; attempt < 100; attempt++) {

            x = random(50, WORLD_WIDTH - 50);

            y = selectedMode === 0
                ? random(55, 230)
                : random(55, 540);

            if (
                distance(x, y, player.x, player.y) > 100 &&
                !insidePond(x, y, 12) &&
                canMoveTo(x, y)
            ) {
                break;
            }

            x = undefined;
        }

        if (x === undefined) {

            x = 70 + i * 31 % 820;
            y = 70;
        }

        enemies.push({
            x,
            y,

            type: "squirrel",

            speed: random(25, 40),

            angle: random(0, Math.PI * 2),

            directionTime: 0,
            scaredUntil: 0,

            facingLeft: true,

            homeX: x,
            homeY: y
        });
    }

    // Bees near the pond
    for (
        let i = 0;
        i < difficulty.beeCount;
        i++
    ) {

        const angle =
            i * Math.PI * 2 /
            difficulty.beeCount;

        const x = pond.x +
            Math.cos(angle) * (pond.radiusX + 20);

        const y = pond.y +
            Math.sin(angle) * (pond.radiusY + 20);

        enemies.push({
            x,
            y,

            type: "bee",

            speed: 45,

            angle: random(0, Math.PI * 2),

            directionTime: 0,
            scaredUntil: 0,

            facingLeft: true,

            homeX: x,
            homeY: y
        });
    }
}


// ==================================================
// 17. ENEMY BEHAVIOR
// ==================================================

function updateEnemies(dt) {

    const now = Date.now();

    for (const enemy of enemies) {

        if (gameState !== "playing") {
            break;
        }

        const dx = player.x - enemy.x;
        const dy = player.y - enemy.y;

        const dist = Math.hypot(dx, dy);

        let speed =
            enemy.speed *
            getDifficultyMultiplier();

        // Scared enemies run away
        if (now < enemy.scaredUntil) {

            enemy.angle = Math.atan2(-dy, -dx);

            speed *= 1.7;
        }

        // Bees chase Thor
        else if (
            enemy.type === "bee" &&
            dist < 100 + selectedMode * 20
        ) {

            enemy.angle = Math.atan2(dy, dx);
        }

        // Aggressive squirrels
        else if (
            enemy.type === "squirrel" &&
            difficulty.chaseRange > 0 &&
            dist < difficulty.chaseRange
        ) {

            enemy.angle = Math.atan2(dy, dx);
        }

        // Squirrels look for collectibles
        else if (enemy.type === "squirrel") {

            let target = null;
            let nearest = 75;

            for (const item of collectibles) {

                if (item.type === "heart") {
                    continue;
                }

                const itemDistance = distance(
                    enemy.x,
                    enemy.y,
                    item.x,
                    item.y
                );

                if (itemDistance < nearest) {

                    nearest = itemDistance;
                    target = item;
                }
            }

            if (target) {

                enemy.angle = Math.atan2(
                    target.y - enemy.y,
                    target.x - enemy.x
                );

                // Steal nearby items
                if (nearest < 9) {

                    const index =
                        collectibles.indexOf(target);

                    if (index !== -1) {

                        collectibles.splice(index, 1);

                        addParticle(
                            enemy.x,
                            enemy.y - 10,
                            "STOLEN!",
                            "#F5EDD8"
                        );

                        spawnCollectible();
                    }
                }

            } else if (now > enemy.directionTime) {

                enemy.angle = random(0, Math.PI * 2);

                enemy.directionTime =
                    now + random(700, 2000);
            }
        }

        // Bees return to the pond
        else {

            if (
                distance(
                    enemy.x,
                    enemy.y,
                    enemy.homeX,
                    enemy.homeY
                ) > 85
            ) {

                enemy.angle = Math.atan2(
                    enemy.homeY - enemy.y,
                    enemy.homeX - enemy.x
                );

            } else if (now > enemy.directionTime) {

                enemy.angle = random(0, Math.PI * 2);

                enemy.directionTime = now + 800;
            }
        }

        // Calculate next enemy position
        const nextX =
            enemy.x +
            Math.cos(enemy.angle) * speed * dt;

        const nextY =
            enemy.y +
            Math.sin(enemy.angle) * speed * dt;

        // Squirrels avoid the pond
        if (
            enemy.type === "squirrel" &&
            insidePond(nextX, nextY, 8)
        ) {

            enemy.angle += Math.PI / 2;

            const sideX =
                enemy.x +
                Math.cos(enemy.angle) * speed * dt;

            const sideY =
                enemy.y +
                Math.sin(enemy.angle) * speed * dt;

            if (!insidePond(sideX, sideY, 8)) {

                enemy.x = clamp(
                    sideX,
                    20,
                    WORLD_WIDTH - 20
                );

                enemy.y = clamp(
                    sideY,
                    28,
                    WORLD_HEIGHT - 28
                );
            }

        } else {

            enemy.x = clamp(
                nextX,
                20,
                WORLD_WIDTH - 20
            );

            enemy.y = clamp(
                nextY,
                28,
                WORLD_HEIGHT - 28
            );
        }

        // Enemy facing direction
        enemy.facingLeft =
            Math.cos(enemy.angle) < 0;

        // Damage Thor on contact
        if (
            distance(
                player.x,
                player.y,
                enemy.x,
                enemy.y
            ) < 14 &&

            now >= enemy.scaredUntil &&

            now - player.lastDamage >
                difficulty.damageCooldown
        ) {

            damagePlayer();
        }
    }
}

function drawEnemy(enemy) {

    const bounce = Math.sin(
        Date.now() / 100 + enemy.x
    ) * 2;

    if (enemy.type === "squirrel") {

        pixel(
            enemy.x - 6,
            enemy.y + 6,
            12,
            3,
            "#628944"
        );

        drawSquirrel(
            enemy.x - 8,
            enemy.y - 8 + bounce,
            1,
            enemy.facingLeft
        );

    } else {

        drawBee(
            enemy.x - 6,
            enemy.y - 10 + bounce
        );
    }

    // Show when an enemy is scared
    if (Date.now() < enemy.scaredUntil) {

        drawText(
            "!",
            enemy.x,
            enemy.y - 15,
            9,
            "#FFF1CE",
            700
        );
    }
}


// ==================================================
// 18. CONTROLLER ORIENTATION MENU
// ==================================================

// Show the handedness selection screen
function showOrientationMenu(nextScreen = "intro") {

    gameState = "orientation";

    orientationNext = nextScreen;

    // Highlight the current controller orientation
    selectedHand = handedness === "left" ? 0 : 1;

    menuJoystickReady = false;

    startButton.textContent = "Confirm Controls";

    // LEDs remain off outside gameplay
    sendCommand("R");
}

function changeHand(direction) {

    selectedHand =
        (selectedHand + direction + handOptions.length) %
        handOptions.length;
}

// Confirm the selected handedness
function confirmHand() {

    handedness =
        handOptions[selectedHand].value;

    menuJoystickReady = false;

    console.log(
        "Controller orientation:",
        handedness
    );

    // First time: watch the opening movie
    if (orientationNext === "intro") {

        startIntro();

    } else {

        // Replay: skip the opening movie
        showDifficultyMenu();
    }
}


// ==================================================
// 19. CONTROLLER PIXEL ART
// ==================================================

function drawController(x, y, rightHanded = false) {

    ctx.save();

    ctx.translate(x, y);

    // Rotate the controller illustration
    // for right-handed players.
    if (rightHanded) {

        ctx.translate(100, 44);

        ctx.rotate(Math.PI);
    }

    // Controller body shadow
    pixel(3, 5, 100, 44, "#65472F");

    // Controller enclosure
    pixel(0, 0, 100, 44, "#4C392B");
    pixel(2, 2, 96, 40, "#C29B69");
    pixel(4, 4, 92, 3, "#DFB67E");

    // Joystick module
    pixel(9, 10, 30, 28, "#304C32");
    pixel(11, 12, 26, 24, "#4D7940");

    // Joystick cap
    pixelEllipse(
        24,
        24,
        12,
        12,
        "#302A2C"
    );

    pixelEllipse(
        24,
        24,
        9,
        9,
        "#50484D"
    );

    pixel(19, 19, 5, 3, "#74676B");

    // Potentiometer
    pixelEllipse(
        79,
        24,
        13,
        13,
        "#4C392B"
    );

    pixelEllipse(
        79,
        24,
        10,
        10,
        "#795B3E"
    );

    // Knob position marker
    pixel(78, 14, 2, 8, "#F5EDD8");

    // LED indicators
    const ledColors = [
        "#D56B4E",
        "#EFC76B",
        "#587B40",
        "#FFFFFF"
    ];

    for (let i = 0; i < 4; i++) {

        pixel(
            43 + i * 6,
            9,
            4,
            4,
            "#4C392B"
        );

        pixel(
            44 + i * 6,
            10,
            2,
            2,
            ledColors[i]
        );
    }

    // Buzzer grille
    for (let row = 0; row < 3; row++) {

        for (let col = 0; col < 3; col++) {

            pixel(
                46 + col * 4,
                23 + row * 4,
                2,
                2,
                "#65472F"
            );
        }
    }

    ctx.restore();
}


// ==================================================
// 20. DRAW ORIENTATION SELECTION SCREEN
// ==================================================

function drawOrientationMenu() {

    drawWorldView(320, 200);

    // Main panel
    pixel(15, 8, 290, 184, "#4C392B");
    pixel(19, 12, 282, 176, "#F5EDD8");

    drawHeading(
        "CHOOSE YOUR CONTROLS",
        160,
        29,
        9.5,
        "#354E26"
    );

    drawText(
        "How do you hold your controller?",
        160,
        43,
        9,
        "#65472F",
        600
    );

    // Draw both handedness choices
    for (let i = 0; i < handOptions.length; i++) {

        const option = handOptions[i];

        const x = 27 + i * 137;

        const selected = i === selectedHand;

        // Option border
        pixel(
            x,
            53,
            129,
            102,
            selected
                ? "#476638"
                : "#C5B28E"
        );

        // Option background
        pixel(
            x + 2,
            55,
            125,
            98,
            selected
                ? "#E5D6B5"
                : "#F5EDD8"
        );

        // Draw physical controller illustration
        drawController(
            x + 14,
            65,
            i === 1
        );

        // Handedness label
        drawHeading(
            option.name,
            x + 64.5,
            127,
            8,
            "#354E26"
        );

        // Description
        drawText(
            option.description,
            x + 64.5,
            139,
            8,
            "#65472F",
            600
        );

        if (selected) {

            drawText(
                "SELECTED",
                x + 64.5,
                150,
                8,
                "#476638",
                700
            );
        }
    }

    drawText(
        "TILT JOYSTICK OR USE ARROW KEYS",
        160,
        172,
        8.5,
        "#65472F",
        700
    );

    drawText(
        "PRESS BUTTON TO CONFIRM",
        160,
        183,
        9,
        "#354E26",
        700
    );
}


// ==================================================
// 21. ORIENTATION MENU JOYSTICK INPUT
// ==================================================

function updateOrientationMenu() {

    if (!controllerConnected) {
        return;
    }

    if (Date.now() - lastControllerData > 300) {
        return;
    }

    // Handedness has not been confirmed yet.
    // Read both original joystick axes.
    const x = joystickAxis(
        controller.x,
        centerX
    );

    const y = joystickAxis(
        controller.y,
        centerY
    );

    // Wait for the joystick to return to center.
    if (Math.abs(x) < 0.25 && Math.abs(y) < 0.25) {

        menuJoystickReady = true;
    }

    if (!menuJoystickReady) {
        return;
    }

    // Either direction switches between
    // the two handedness choices.
    // This works regardless of how the player
    // is holding the controller initially.
    if (Math.abs(x) > 0.55 || Math.abs(y) > 0.55) {

        changeHand(1);

        menuJoystickReady = false;
    }
}


// ==================================================
// 22. DIFFICULTY SELECTION
// ==================================================

function showDifficultyMenu() {

    gameState = "difficulty";

    menuJoystickReady = false;

    startButton.textContent = "Confirm Mode";

    sendCommand("R");
}

function changeMode(direction) {

    selectedMode =
        (selectedMode + direction + modes.length) %
        modes.length;
}

function confirmMode() {

    difficulty = modes[selectedMode];

    showTutorial();
}

function updateDifficultyMenu() {

    if (!controllerConnected) {
        return;
    }

    if (Date.now() - lastControllerData > 300) {
        return;
    }

    // Use the selected controller orientation
    const movement = getJoystickMovement();

    const y = movement.y;

    // Require the joystick to return to center
    if (
        Math.abs(movement.x) < 0.25 &&
        Math.abs(y) < 0.25
    ) {

        menuJoystickReady = true;
    }

    if (!menuJoystickReady) {
        return;
    }

    if (y < -0.55) {

        changeMode(-1);

        menuJoystickReady = false;
    }

    else if (y > 0.55) {

        changeMode(1);

        menuJoystickReady = false;
    }
}

function drawDifficultyMenu() {

    drawWorldView(320, 200);

    // Main panel
    pixel(15, 8, 290, 184, "#4C392B");
    pixel(19, 12, 282, 176, "#F5EDD8");

    drawHeading(
        "CHOOSE YOUR MODE",
        160,
        29,
        10,
        "#354E26"
    );

    drawText(
        "How brave is Thor today?",
        160,
        42,
        10,
        "#65472F",
        600
    );

    // Draw difficulty options
    for (let i = 0; i < modes.length; i++) {

        const mode = modes[i];

        const y = 49 + i * 39;

        const selected = i === selectedMode;

        pixel(
            29,
            y,
            262,
            35,
            selected
                ? mode.color
                : "#C5B28E"
        );

        pixel(
            31,
            y + 2,
            258,
            31,
            selected
                ? "#E5D6B5"
                : "#F5EDD8"
        );

        // Pixel-art selection arrow
        if (selected) {

            drawPixels(37, y + 11, [
                [0, 0, 3, 3, mode.color],
                [3, 3, 3, 3, mode.color],
                [6, 6, 3, 3, mode.color],
                [3, 9, 3, 3, mode.color],
                [0, 12, 3, 3, mode.color]
            ]);
        }

        // Sharp mode name
        drawHeading(
            mode.name,
            160,
            y + 14,
            9,
            mode.color
        );

        // Sharp description text
        drawText(
            mode.description,
            160,
            y + 27,
            9,
            "#65472F",
            600
        );
    }

    drawText(
        "MOVE UP / DOWN TO SELECT",
        160,
        176,
        9,
        "#65472F",
        700
    );

    drawText(
        "PRESS BUTTON TO CONFIRM",
        160,
        185,
        8.5,
        "#354E26",
        700
    );
}


// ==================================================
// 23. KEYBOARD CONTROLS
// ==================================================

window.addEventListener("keydown", function(event) {

    const key = event.key.toLowerCase();

    keys[key] = true;

    // Prevent page scrolling
    if (
        key.startsWith("arrow") ||
        key === " " ||
        key === "enter"
    ) {

        event.preventDefault();
    }

    if (event.repeat) {
        return;
    }

    // Handedness selection
    if (gameState === "orientation") {

        if (key === "arrowleft" || key === "a") {

            selectedHand = 0;

        } else if (
            key === "arrowright" ||
            key === "d"
        ) {

            selectedHand = 1;

        } else if (
            key === "arrowup" ||
            key === "arrowdown" ||
            key === "w" ||
            key === "s"
        ) {

            changeHand(1);

        } else if (
            key === "enter" ||
            key === " "
        ) {

            confirmHand();
        }

        return;
    }

    // Difficulty selection
    if (gameState === "difficulty") {

        if (key === "arrowup" || key === "w") {

            changeMode(-1);

        } else if (
            key === "arrowdown" ||
            key === "s"
        ) {

            changeMode(1);

        } else if (
            key === "enter" ||
            key === " "
        ) {

            confirmMode();
        }

        return;
    }

    // Bark during gameplay
    if (key === " " && gameState === "playing") {

        bark();
    }

    // Keyboard bark power fallback
    if (!controllerConnected) {

        if (key === "q") {

            player.barkPower = clamp(
                player.barkPower - 10,
                0,
                100
            );
        }

        if (key === "e") {

            player.barkPower = clamp(
                player.barkPower + 10,
                0,
                100
            );
        }
    }

    // Continue to the next screen
    if (key === "enter") {

        advanceGame();
    }
});

window.addEventListener("keyup", function(event) {

    keys[event.key.toLowerCase()] = false;
});

window.addEventListener("blur", function() {

    for (const key in keys) {

        keys[key] = false;
    }
});


// ==================================================
// 24. CONNECT ARDUINO
// ==================================================

async function connectArduino() {

    // Check browser support
    if (!("serial" in navigator)) {

        connectionStatus.textContent =
            "Please use Chrome or Edge.";

        return;
    }

    if (controllerConnected || connecting || closing) {
        return;
    }

    connecting = true;

    connectButton.disabled = true;

    connectionStatus.textContent =
        "Connecting controller...";

    try {

        // Select the Arduino serial port
        serialPort =
            await navigator.serial.requestPort();

        await serialPort.open({
            baudRate: 9600
        });

        serialReader =
            serialPort.readable.getReader();

        serialWriter =
            serialPort.writable.getWriter();

        serialBuffer = "";

        previousButton = null;

        lastControllerData = 0;

        serialQueue = Promise.resolve();

        // Allow the Arduino to restart
        await new Promise(resolve =>
            setTimeout(resolve, 2000)
        );

        controllerConnected = true;

        connectionStatus.textContent =
            "Arduino Controller Connected!";

        connectionStatus.classList.add("connected");

        connectButton.textContent = "Disconnect";

        await sendCommand("P");

        // Send heartbeat every second
        heartbeatTimer = setInterval(() => {

            sendCommand("P");

        }, 1000);

        // Synchronize physical LEDs
        if (gameState === "playing") {

            await sendCommand(
                "S" + String(player.lives)
            );

        } else {

            await sendCommand("R");
        }

        // Start reading the controller
        readArduino();

    } catch (error) {

        console.error("Connection error:", error);

        await closeArduino();

        connectionStatus.textContent =
            "Connection failed. Try again.";

    } finally {

        connecting = false;

        connectButton.disabled = false;
    }
}


// ==================================================
// 25. READ ARDUINO DATA
// ==================================================

async function readArduino() {

    const decoder = new TextDecoder();

    const reader = serialReader;

    try {

        while (controllerConnected) {

            const { value, done } =
                await reader.read();

            if (done) {
                break;
            }

            // Convert serial bytes into text
            serialBuffer += decoder.decode(
                value,
                { stream: true }
            );

            // Separate complete lines
            const lines =
                serialBuffer.split("\n");

            // Save the unfinished line
            serialBuffer = lines.pop();

            for (const line of lines) {

                processControllerData(line.trim());
            }

            // Prevent an invalid buffer
            if (serialBuffer.length > 100) {

                serialBuffer = "";
            }
        }

    } catch (error) {

        if (!closing) {

            console.error(
                "Serial read error:",
                error
            );
        }

    } finally {

        try {

            reader.releaseLock();

        } catch (error) {

            console.error(error);
        }

        if (serialReader === reader) {

            serialReader = null;
        }

        if (controllerConnected && !closing) {

            await closeArduino();
        }
    }
}


// ==================================================
// 26. REVERSED POTENTIOMETER
// ==================================================

// UPDATED:
//
// Clockwise rotation increases bark power.
// Counterclockwise rotation decreases bark power.
//
// The calculation stays the same in both
// left-handed and right-handed modes.

function getPotentiometerPower() {

    const value = clamp(
        controller.pot,
        0,
        1023
    );

    return Math.round(
        (1023 - value) / 1023 * 100
    );
}


// ==================================================
// 27. PROCESS CONTROLLER INPUT
// ==================================================

function processControllerData(data) {

    // Expected data:
    // X,Y,Button,Potentiometer

    if (!/^\d+,\d+,[01],\d+$/.test(data)) {

        return;
    }

    const values = data.split(",").map(Number);

    // Check analog input range
    if (
        values[0] > 1023 ||
        values[1] > 1023 ||
        values[3] > 1023
    ) {

        return;
    }

    // Store input values
    controller.x = values[0];
    controller.y = values[1];
    controller.button = values[2];
    controller.pot = values[3];

    lastControllerData = Date.now();

    // UPDATED: reversed potentiometer
    player.barkPower = getPotentiometerPower();

    // Detect a new joystick button press
    if (
        previousButton === 1 &&
        controller.button === 0
    ) {

        if (gameState === "playing") {

            bark();

        } else {

            advanceGame();
        }
    }

    previousButton = controller.button;
}


// ==================================================
// 28. SEND ARDUINO COMMANDS
// ==================================================

function sendCommand(command) {

    if (!controllerConnected || !serialWriter) {

        return Promise.resolve();
    }

    const writer = serialWriter;

    // Queue commands to preserve their order
    serialQueue = serialQueue.then(async () => {

        if (
            !controllerConnected ||
            serialWriter !== writer
        ) {

            return;
        }

        try {

            const encoder = new TextEncoder();

            await writer.write(
                encoder.encode(command)
            );

        } catch (error) {

            console.error(
                "Serial write error:",
                error
            );
        }
    });

    return serialQueue;
}


// ==================================================
// 29. DISCONNECT ARDUINO
// ==================================================

async function closeArduino() {

    if (closing) {
        return;
    }

    closing = true;

    connectButton.disabled = true;

    clearInterval(heartbeatTimer);

    // Turn off LEDs and buzzer
    if (controllerConnected && serialWriter) {

        await sendCommand("R");
    }

    controllerConnected = false;

    // Reset controller input
    controller.x = centerX;
    controller.y = centerY;

    previousButton = null;

    lastControllerData = 0;

    // Release the serial reader
    if (serialReader) {

        const reader = serialReader;

        try {

            await reader.cancel();

        } catch (error) {

            console.error(error);
        }

        if (serialReader === reader) {

            try {

                reader.releaseLock();

            } catch (error) {

                console.error(error);
            }

            serialReader = null;
        }
    }

    // Release the serial writer
    if (serialWriter) {

        try {

            serialWriter.releaseLock();

        } catch (error) {

            console.error(error);
        }

        serialWriter = null;
    }

    // Close the port
    if (serialPort) {

        try {

            await serialPort.close();

        } catch (error) {

            console.error(error);
        }

        serialPort = null;
    }

    closing = false;

    connectButton.disabled = false;

    connectButton.textContent =
        "Connect Controller";

    connectionStatus.textContent =
        "Keyboard Mode";

    connectionStatus.classList.remove("connected");
}


// ==================================================
// 30. JOYSTICK CALIBRATION
// ==================================================

function joystickAxis(value, center) {

    const difference = value - center;

    // Ignore small joystick movements
    if (Math.abs(difference) < deadZone) {

        return 0;
    }

    const direction = Math.sign(difference);

    const availableRange = direction > 0
        ? 1023 - center
        : center;

    const magnitude =
        (Math.abs(difference) - deadZone) /
        Math.max(1, availableRange - deadZone);

    return direction * clamp(magnitude, 0, 1);
}


// ==================================================
// 31. LEFT / RIGHT-HANDED JOYSTICK MAPPING
// ==================================================

function getJoystickMovement() {

    // Read original joystick X and Y values
    const originalX = joystickAxis(
        controller.x,
        centerX
    ) * (invertX ? -1 : 1);

    const originalY = joystickAxis(
        controller.y,
        centerY
    ) * (invertY ? -1 : 1);

    // RIGHT-HANDED MODE
    //
    // The controller is rotated 180 degrees
    // from the original left-handed position.
    //
    // Reverse both movement axes.

    if (handedness === "right") {

        return {
            x: -originalY,
            y: originalX
        };
    }

    // LEFT-HANDED MODE
    //
    // Keep the original working orientation.

    return {
        x: originalY,
        y: -originalX
    };
}


// ==================================================
// 32. PLAYER MOVEMENT
// ==================================================

function updatePlayer(dt) {

    let moveX = 0;
    let moveY = 0;

    // Keyboard controls stay unchanged.
    if (keys["a"] || keys["arrowleft"]) {
        moveX -= 1;
    }

    if (keys["d"] || keys["arrowright"]) {
        moveX += 1;
    }

    if (keys["w"] || keys["arrowup"]) {
        moveY -= 1;
    }

    if (keys["s"] || keys["arrowdown"]) {
        moveY += 1;
    }

    // Arduino joystick controls
    if (
        controllerConnected &&
        Date.now() - lastControllerData < 300
    ) {

        // Apply the selected handedness
        const movement = getJoystickMovement();

        moveX += movement.x;
        moveY += movement.y;
    }

    const length = Math.hypot(moveX, moveY);

    player.moving = length > 0;

    // Prevent faster diagonal movement
    if (length > 1) {

        moveX /= length;
        moveY /= length;
    }

    // Thor's facing direction
    if (moveX < 0) {

        player.facingLeft = true;
    }

    if (moveX > 0) {

        player.facingLeft = false;
    }

    // Calculate the next position
    const nextX =
        player.x + moveX * player.speed * dt;

    const nextY =
        player.y + moveY * player.speed * dt;

    // Check collisions
    if (canMoveTo(nextX, player.y)) {

        player.x = nextX;
    }

    if (canMoveTo(player.x, nextY)) {

        player.y = nextY;
    }

    // Keep Thor inside the world
    player.x = clamp(
        player.x,
        18,
        WORLD_WIDTH - 18
    );

    player.y = clamp(
        player.y,
        30,
        WORLD_HEIGHT - 30
    );
}

function canMoveTo(x, y) {

    // Prevent walking into the pond
    if (insidePond(x, y, 8)) {

        return false;
    }

    // Prevent walking through tree trunks
    for (const tree of trees) {

        const trunkX = tree.x +
            (tree.type === "pine" ? 18 : 23);

        const trunkY = tree.y + 38;

        if (
            distance(
                x,
                y,
                trunkX,
                trunkY
            ) < 11
        ) {

            return false;
        }
    }

    return true;
}

function drawPlayer() {

    // Flash when taking damage
    if (
        Date.now() - player.lastDamage <
            difficulty.damageCooldown &&

        Math.floor(Date.now() / 100) % 2 === 0
    ) {

        return;
    }

    let bounce = 0;

    if (player.moving) {

        bounce =
            Math.sin(Date.now() / 65) * 2;
    }

    // Thor's shadow
    pixel(
        player.x - 10,
        player.y + 5,
        20,
        3,
        "#628944"
    );

    drawThor(
        player.x - 12,
        player.y - 13 + bounce,
        1,
        player.facingLeft
    );
}


// ==================================================
// 33. SCROLLING CAMERA
// ==================================================

function updateCamera(dt) {

    let targetX =
        player.x - VIEW_WIDTH / 2;

    let targetY =
        player.y - VIEW_HEIGHT / 2;

    // Keep the camera inside the world
    targetX = clamp(
        targetX,
        0,
        WORLD_WIDTH - VIEW_WIDTH
    );

    targetY = clamp(
        targetY,
        0,
        WORLD_HEIGHT - VIEW_HEIGHT
    );

    // Smooth camera movement
    const smooth = Math.min(dt * 8, 1);

    camera.x +=
        (targetX - camera.x) * smooth;

    camera.y +=
        (targetY - camera.y) * smooth;
}


// ==================================================
// 34. BARKING ABILITY
// ==================================================

function getBarkRadius() {

    // Higher power creates a larger bark radius
    return 20 + player.barkPower * 0.65;
}

function getBarkCooldown() {

    // Higher power requires a longer cooldown
    return 500 + player.barkPower * 25;
}

function bark() {

    if (gameState !== "playing") {
        return;
    }

    const now = Date.now();

    // Check the cooldown
    if (
        now - player.lastBark <
        player.barkCooldown
    ) {

        return;
    }

    player.lastBark = now;

    player.barkCooldown =
        getBarkCooldown();

    const radius = getBarkRadius();

    // Create visual bark wave
    barkWaves.push({
        x: player.x,
        y: player.y,
        radius,
        start: now
    });

    addParticle(
        player.x,
        player.y - 18,
        "WOOF!",
        "#FFF1CE"
    );

    // Scare nearby enemies
    for (const enemy of enemies) {

        const dist = distance(
            player.x,
            player.y,
            enemy.x,
            enemy.y
        );

        if (dist < radius) {

            const scaredDuration =
                selectedMode === 2 ? 1800 :
                selectedMode === 1 ? 2200 :
                2500;

            enemy.scaredUntil =
                now + scaredDuration;
        }
    }

    // Send buzzer command
    gameFeedback("bark");
}

function drawBarkWaves() {

    const now = Date.now();

    barkWaves = barkWaves.filter(wave =>
        now - wave.start < 450
    );

    for (const wave of barkWaves) {

        const progress =
            (now - wave.start) / 450;

        const radius =
            wave.radius * progress;

        ctx.save();

        ctx.globalAlpha = 1 - progress;

        // Draw the expanding pixel-art circle
        for (
            let angle = 0;
            angle < Math.PI * 2;
            angle += 0.10
        ) {

            pixel(
                wave.x + Math.cos(angle) * radius,
                wave.y + Math.sin(angle) * radius,
                2,
                2,
                "#FFF1CE"
            );
        }

        ctx.restore();
    }
}


// ==================================================
// 35. COLLECT ITEMS
// ==================================================

function checkCollectibles() {

    for (
        let i = collectibles.length - 1;
        i >= 0;
        i--
    ) {

        const item = collectibles[i];

        const dist = distance(
            player.x,
            player.y,
            item.x,
            item.y
        );

        if (dist >= 15) {
            continue;
        }

        let feedbackEvent = "collect";

        // Heart restores health
        if (item.type === "heart") {

            if (player.lives < 3) {

                player.lives++;

                addParticle(
                    player.x,
                    player.y - 12,
                    "+1 LIFE",
                    "#F29C91"
                );

                feedbackEvent = "heal";

            } else {

                player.score += 5;

                addParticle(
                    player.x,
                    player.y - 12,
                    "+5",
                    "#FFF1CE"
                );
            }

        } else {

            // Other items increase the score
            player.score += item.value;

            addParticle(
                player.x,
                player.y - 12,
                "+" + item.value,
                "#FFF1CE"
            );
        }

        // Physical feedback
        gameFeedback(feedbackEvent);

        // Remove and replace the collected item
        collectibles.splice(i, 1);

        spawnCollectible();

        // Check the winning condition
        if (player.score >= difficulty.targetScore) {

            finishGame(true);

            return;
        }
    }
}


// ==================================================
// 36. DAMAGE AND HEALTH
// ==================================================

function damagePlayer() {

    if (gameState !== "playing") {
        return;
    }

    // Remove one life
    player.lives = Math.max(
        0,
        player.lives - 1
    );

    player.lastDamage = Date.now();

    addParticle(
        player.x,
        player.y - 15,
        "OUCH!",
        "#F29C91"
    );

    // End gameplay when health reaches zero
    if (player.lives === 0) {

        endReason = "health";

        finishGame(false);

    } else {

        // Update physical health LEDs
        gameFeedback("damage");
    }
}


// ==================================================
// 37. FLOATING TEXT
// ==================================================

function addParticle(x, y, text, color) {

    particles.push({
        x,
        y,
        text,
        color,
        start: Date.now()
    });
}

function drawParticles() {

    const now = Date.now();

    particles = particles.filter(p =>
        now - p.start < 1000
    );

    for (const particle of particles) {

        const progress =
            (now - particle.start) / 1000;

        ctx.save();

        ctx.globalAlpha = 1 - progress;

        // Text shadow
        drawText(
            particle.text,
            particle.x + 1,
            particle.y - progress * 15 + 1,
            9,
            "#4C392B",
            700
        );

        // Floating text
        drawText(
            particle.text,
            particle.x,
            particle.y - progress * 15,
            9,
            particle.color,
            700
        );

        ctx.restore();
    }
}


// ==================================================
// 38. AREA NAMES
// ==================================================

function getAreaName() {

    if (player.y < 200) {

        return "SQUIRREL FOREST";
    }

    if (
        distance(
            player.x,
            player.y,
            pond.x,
            pond.y
        ) < 175
    ) {

        return "LILY POND";
    }

    return "THOR'S YARD";
}


// ==================================================
// 39. HIGH-RESOLUTION GAME INTERFACE
// ==================================================

function drawHUD() {

    // Top information bar
    pixel(0, 0, 320, 24, "#4C392B");

    // Current score
    drawText(
        "SCORE " +
        player.score +
        "/" +
        difficulty.targetScore,

        54,
        15,
        10,
        "#F5EDD8",
        700
    );

    // Mode name or countdown timer
    if (difficulty.timeLimit > 0) {

        const remaining =
            gameState === "playing"
                ? getRemainingTime()
                : Math.max(
                    0,
                    difficulty.timeLimit - finalTime
                );

        drawText(
            formatTime(remaining),
            170,
            16,
            13,

            remaining <= 20
                ? "#F29C91"
                : "#F5EDD8",

            700
        );

    } else {

        drawText(
            selectedMode === 0
                ? "COZY"
                : "ADVENTURE",

            170,
            15,
            9,
            "#EFC76B",
            700
        );
    }

    // Health display
    for (let i = 0; i < 3; i++) {

        drawHeart(
            262 + i * 18,
            5,

            i < player.lives
                ? "#E26F65"
                : "#795B55"
        );
    }

    // Current area
    pixel(98, 27, 124, 15, "#4C392B");
    pixel(100, 29, 120, 11, "#F5EDD8");

    drawText(
        getAreaName(),
        160,
        37,
        8,
        "#354E26",
        700
    );

    // Bottom information bar
    pixel(0, 180, 320, 20, "#4C392B");

    drawText(
        "POWER",
        23,
        193,
        9,
        "#F5EDD8",
        700
    );

    // Bark power bar
    pixel(46, 185, 85, 10, "#795B3E");

    pixel(
        48,
        187,
        81 * player.barkPower / 100,
        6,
        "#EFC76B"
    );

    drawText(
        player.barkPower + "%",
        148,
        193,
        9,
        "#F5EDD8",
        700
    );

    // Bark cooldown
    const remaining = Math.max(
        0,

        player.barkCooldown -
        (Date.now() - player.lastBark)
    );

    if (remaining === 0) {

        drawText(
            "BARK READY!",
            251,
            193,
            9,
            "#A9CD85",
            700
        );

    } else {

        drawText(
            "WAIT " +
            (remaining / 1000).toFixed(1) +
            "s",

            251,
            193,
            9,
            "#EFC76B",
            700
        );
    }

    // Ultimate Mode chaos level
    if (difficulty.progressiveDifficulty) {

        const elapsed =
            gameState === "playing"
                ? getElapsedTime()
                : finalTime;

        const stage = Math.min(
            4,
            Math.floor(elapsed / 30) + 1
        );

        pixel(5, 27, 76, 14, "#4C392B");

        drawText(
            "CHAOS LV." + stage,
            43,
            37,
            8,
            "#F29C91",
            700
        );
    }

    // Display current controller orientation
    pixel(5, 47, 39, 12, "#4C392B");

    drawText(
        handedness === "left"
            ? "L-HAND"
            : "R-HAND",

        24.5,
        55.5,
        6.5,
        "#F5EDD8",
        700
    );
}


// ==================================================
// 40. MINIMAP
// ==================================================

function drawMinimap() {

    const mapX = 252;
    const mapY = 47;

    const mapW = 60;
    const mapH = 40;

    const scaleX = mapW / WORLD_WIDTH;
    const scaleY = mapH / WORLD_HEIGHT;

    // Map border
    pixel(
        mapX - 2,
        mapY - 2,
        mapW + 4,
        mapH + 4,
        "#4C392B"
    );

    // Yard
    pixel(
        mapX,
        mapY,
        mapW,
        mapH,
        colors.grass
    );

    // Forest
    pixel(
        mapX,
        mapY,
        mapW,
        195 * scaleY,
        "#4D7940"
    );

    // Pond
    pixel(
        mapX + (pond.x - pond.radiusX) * scaleX,
        mapY + (pond.y - pond.radiusY) * scaleY,
        pond.radiusX * 2 * scaleX,
        pond.radiusY * 2 * scaleY,
        colors.water
    );

    // Current camera view
    ctx.strokeStyle = "#F5EDD8";
    ctx.lineWidth = 1;

    ctx.strokeRect(
        mapX + camera.x * scaleX,
        mapY + camera.y * scaleY,
        VIEW_WIDTH * scaleX,
        VIEW_HEIGHT * scaleY
    );

    // Enemy positions in Ultimate Mode
    if (selectedMode === 2) {

        for (const enemy of enemies) {

            pixel(
                mapX + enemy.x * scaleX,
                mapY + enemy.y * scaleY,
                1,
                1,
                "#B95545"
            );
        }
    }

    // Thor's position
    pixel(
        mapX + player.x * scaleX - 1,
        mapY + player.y * scaleY - 1,
        3,
        3,
        "#FFF1CE"
    );
}


// ==================================================
// 41. GAMEPLAY DRAWING
// ==================================================

function drawGameplay() {

    ctx.save();

    // Move the world relative to the camera
    ctx.translate(
        -Math.round(camera.x),
        -Math.round(camera.y)
    );

    drawWorldGround();

    drawCollectibles();

    // Sort objects by vertical position
    const objects = [];

    for (const tree of trees) {

        objects.push({
            y: tree.y + 40,
            type: "tree",
            data: tree
        });
    }

    for (const enemy of enemies) {

        objects.push({
            y: enemy.y,
            type: "enemy",
            data: enemy
        });
    }

    objects.push({
        y: player.y,
        type: "player"
    });

    objects.sort((a, b) => a.y - b.y);

    for (const object of objects) {

        if (object.type === "tree") {

            const tree = object.data;

            if (tree.type === "pine") {

                drawPineTree(
                    tree.x,
                    tree.y
                );

            } else {

                drawTree(
                    tree.x,
                    tree.y
                );
            }

        } else if (object.type === "enemy") {

            drawEnemy(object.data);

        } else {

            drawPlayer();
        }
    }

    drawBarkWaves();

    drawParticles();

    ctx.restore();

    // Draw fixed interface
    drawHUD();

    drawMinimap();
}


// ==================================================
// 42. TITLE SCREEN
// ==================================================

function drawTitle() {

    drawWorldView(320, 200);

    // Wooden title sign
    pixel(39, 44, 248, 48, "#65472F");
    pixel(35, 40, 250, 48, "#4C392B");
    pixel(38, 43, 244, 42, "#C29B69");
    pixel(42, 47, 236, 34, "#F5EDD8");

    drawHeading(
        "LITTLE BARK",
        160,
        63,
        16,
        "#354E26"
    );

    drawText(
        "Thor's Backyard",
        160,
        76,
        11,
        "#65472F",
        700
    );

    // Animated Thor
    const bounce =
        Math.sin(Date.now() / 250) * 2;

    pixel(139, 136, 42, 4, "#628944");

    drawThor(
        136,
        101 + bounce,
        2,
        true
    );

    // Decorative squirrels
    drawSquirrel(65, 110, 2, false);
    drawSquirrel(225, 115, 2, true);

    // Decorative bones
    drawBone(105, 120);
    drawBone(202, 120, true);

    // Start prompt
    pixel(91, 146, 138, 20, "#4C392B");
    pixel(93, 148, 134, 16, "#F5EDD8");

    if (Math.floor(Date.now() / 600) % 2 === 0) {

        drawHeading(
            "PRESS START",
            160,
            159,
            9,
            "#354E26"
        );
    }
}


// ==================================================
// 43. START OPENING MOVIE
// ==================================================

function startIntro() {

    // The intro begins only after
    // the player confirms controller orientation.

    gameState = "intro";

    sceneStart = Date.now();

    startButton.textContent = "Skip Intro";

    sendCommand("R");
}


// ==================================================
// 44. ANIMATED OPENING MOVIE
// ==================================================

function drawDialogue(message) {

    pixel(10, 157, 300, 35, "#4C392B");
    pixel(13, 160, 294, 29, "#F5EDD8");

    drawText(
        message,
        160,
        178,
        10,
        "#4C392B",
        600
    );
}

function drawIntro() {

    const elapsed = Date.now() - sceneStart;

    const scene =
        Math.floor(elapsed / 4000);

    const progress =
        (elapsed % 4000) / 4000;

    const bounce =
        Math.sin(elapsed / 100) * 2;

    // Scene 1: Thor explores the backyard
    if (scene === 0) {

        drawWorldView(320, 200);

        drawThor(
            100 + progress * 65,
            95 + bounce,
            2,
            false
        );

        drawBone(210, 120);
        drawTreat(180, 75);

        drawDialogue(
            "Thor escaped into the backyard..."
        );
    }

    // Scene 2: Squirrels steal the treats
    else if (scene === 1) {

        drawWorldView(320, 200);

        drawThor(45, 95, 2, false);

        const squirrelX =
            135 + progress * 125;

        drawSquirrel(
            squirrelX,
            75 + bounce,
            2,
            false
        );

        drawBone(squirrelX + 21, 95);

        drawSquirrel(
            245 - progress * 100,
            110,
            2,
            true
        );

        drawText(
            "?!",
            72,
            90,
            18,
            "#D56B4E",
            700
        );

        drawDialogue(
            "HEY! Squirrels stole his treats!"
        );
    }

    // Scene 3: Forest and pond
    else if (scene === 2) {

        if (progress < 0.5) {

            drawWorldView(350, 10);

            drawSquirrel(
                85 + progress * 180,
                100,
                2,
                false
            );

            drawSquirrel(
                210,
                75,
                2,
                true
            );

            drawDialogue(
                "They escaped into the forest!"
            );

        } else {

            drawWorldView(620, 360);

            drawBee(
                80 + Math.sin(elapsed / 200) * 20,
                90
            );

            drawBee(
                230,
                110 + bounce
            );

            drawDialogue(
                "Watch out for bees near the pond!"
            );
        }
    }

    // Scene 4: Thor's mission
    else if (scene === 3) {

        drawWorldView(320, 200);

        drawHeading(
            "MISSION!",
            160,
            65,
            16,
            "#354E26"
        );

        drawThor(
            136,
            95 + bounce,
            2,
            true
        );

        drawBone(85, 100);
        drawBone(220, 100, true);

        drawDialogue(
            "Collect treats. Bark. Save the yard!"
        );
    }

    // Opening movie ends
    else {

        showDifficultyMenu();

        drawDifficultyMenu();

        return;
    }

    // Intro progress bar
    pixel(10, 195, 300, 3, "#65472F");

    pixel(
        10,
        195,
        Math.min(elapsed / 16000, 1) * 300,
        3,
        "#EFC76B"
    );
}


// ==================================================
// 45. TUTORIAL SCREEN
// ==================================================

function showTutorial() {

    gameState = "tutorial";

    startButton.textContent = "Play";

    sendCommand("R");
}

function drawTutorial() {

    drawWorldView(320, 200);

    // Tutorial panel
    pixel(15, 8, 290, 184, "#4C392B");
    pixel(19, 12, 282, 176, "#F5EDD8");

    drawHeading(
        "HOW TO PLAY",
        160,
        26,
        12,
        "#354E26"
    );

    // Difficulty mode
    drawHeading(
        difficulty.name,
        160,
        40,
        9,
        difficulty.color
    );

    // Current handedness
    drawText(
        handedness === "left"
            ? "LEFT-HANDED CONTROLLER"
            : "RIGHT-HANDED CONTROLLER",

        160,
        51,
        8,
        "#476638",
        700
    );

    // Movement and barking
    drawText(
        "JOYSTICK / WASD = MOVE",
        160,
        64,
        9,
        "#65472F",
        700
    );

    drawText(
        "PRESS / SPACE = BARK",
        160,
        76,
        9,
        "#65472F",
        700
    );

    // UPDATED: potentiometer instructions
    drawText(
        "TURN CLOCKWISE = MORE POWER",
        160,
        88,
        9,
        "#65472F",
        700
    );

    // Collectible examples
    drawBone(31, 98);

    drawText(
        "+10",
        62,
        107,
        9,
        "#65472F",
        700
    );

    drawTreat(91, 96);

    drawText(
        "+20",
        122,
        107,
        9,
        "#65472F",
        700
    );

    drawBall(151, 96);

    drawText(
        "+15",
        180,
        107,
        9,
        "#65472F",
        700
    );

    drawBone(211, 98, true);

    drawText(
        "+50",
        242,
        107,
        9,
        "#65472F",
        700
    );

    // Physical health indicators
    pixel(40, 119, 7, 7, "#40B565");

    drawText(
        "3 HP",
        64,
        126,
        9,
        "#354E26",
        700
    );

    pixel(112, 119, 7, 7, "#E4BD38");

    drawText(
        "2 HP",
        136,
        126,
        9,
        "#795B3E",
        700
    );

    pixel(184, 119, 7, 7, "#D56B4E");

    drawText(
        "1 HP",
        208,
        126,
        9,
        "#A64035",
        700
    );

    // Game objective
    drawHeading(
        "COLLECT " +
        difficulty.targetScore +
        " POINTS!",

        160,
        143,
        8.5,
        "#354E26"
    );

    // Ultimate Mode instructions
    if (difficulty.timeLimit > 0) {

        drawText(
            "TIME LIMIT: " +
            difficulty.timeLimit +
            " SECONDS",

            160,
            156,
            10,
            "#A64035",
            700
        );

        drawText(
            "ENEMIES GET FASTER EVERY 30s",
            160,
            168,
            8.5,
            "#A64035",
            700
        );

    } else {

        drawText(
            "HEARTS RESTORE HEALTH",
            160,
            159,
            10,
            "#A64035",
            700
        );
    }

    drawText(
        "PRESS TO BEGIN!",
        160,
        183,
        10,
        "#65472F",
        700
    );
}


// ==================================================
// 46. START GAME
// ==================================================

function startGame() {

    difficulty = modes[selectedMode];

    // Reset player position
    player.x = 480;
    player.y = 300;

    player.lives = 3;
    player.score = 0;

    player.lastBark = -10000;
    player.barkCooldown = 0;

    player.lastDamage = -10000;

    player.facingLeft = true;
    player.moving = false;

    // UPDATED: use reversed potentiometer
    if (controllerConnected) {

        player.barkPower =
            getPotentiometerPower();

    } else {

        player.barkPower = 50;
    }

    // Reset camera
    camera.x = 320;
    camera.y = 200;

    // Clear previous game objects
    collectibles = [];
    enemies = [];
    particles = [];
    barkWaves = [];

    endReason = "";
    finalTime = 0;

    // Starting collectibles
    collectibles.push(
        {
            x: 525,
            y: 300,
            type: "bone",
            value: 10,
            phase: 0
        },
        {
            x: 435,
            y: 320,
            type: "treat",
            value: 20,
            phase: 1
        },
        {
            x: 500,
            y: 350,
            type: "ball",
            value: 15,
            phase: 2
        }
    );

    // Spawn the remaining collectibles
    for (
        let i = 3;
        i < difficulty.itemCount;
        i++
    ) {

        spawnCollectible();
    }

    // Spawn enemies based on difficulty
    spawnEnemies();

    // Start the timer
    gameStartTime = Date.now();

    gameState = "playing";

    startButton.textContent = "Restart";

    // White and green LEDs turn on
    gameFeedback("start");
}


// ==================================================
// 47. GAME END
// ==================================================

function finishGame(won) {

    if (gameState !== "playing") {
        return;
    }

    finalTime = getElapsedTime();

    gameState = won
        ? "win"
        : "gameover";

    player.moving = false;

    // Allow the next player to select
    // their own controller orientation.
    startButton.textContent = "Play Again";

    // Turn off all LEDs and play sound
    gameFeedback(
        won ? "win" : "gameover"
    );
}

function drawEndScreen(won) {

    drawGameplay();

    // Dark overlay
    ctx.fillStyle =
        "rgba(48, 42, 44, 0.55)";

    ctx.fillRect(
        0,
        0,
        VIEW_WIDTH,
        VIEW_HEIGHT
    );

    // Results panel
    pixel(30, 17, 260, 166, "#4C392B");
    pixel(34, 21, 252, 158, "#F5EDD8");

    // Current difficulty
    drawHeading(
        difficulty.name,
        160,
        35,
        9,
        difficulty.color
    );

    // Victory
    if (won) {

        drawHeading(
            "GOOD BOY, THOR!",
            160,
            54,
            12,
            "#476638"
        );

        drawText(
            "The backyard is saved!",
            160,
            68,
            10,
            "#65472F",
            700
        );

        drawBone(85, 88, true);
        drawBone(220, 88, true);

    } else {

        // Game over
        drawHeading(
            endReason === "time"
                ? "TIME'S UP!"
                : "OH NO, THOR!",

            160,
            54,
            12,
            "#A64035"
        );

        drawText(
            endReason === "time"
                ? "The backyard is still in chaos!"
                : "The squirrels win this time...",

            160,
            68,
            9,
            "#65472F",
            600
        );
    }

    // Animated Thor
    const bounce =
        Math.sin(Date.now() / 250) * 2;

    drawThor(
        136,
        75 + bounce,
        2,
        true
    );

    // Final score
    drawHeading(
        "FINAL SCORE: " +
        player.score,

        160,
        126,
        9,
        "#354E26"
    );

    // Final time
    drawText(
        "TIME: " +
        formatTime(finalTime),

        160,
        140,
        10,
        "#65472F",
        700
    );

    // Special Ultimate Mode victory
    if (won && selectedMode === 2) {

        drawHeading(
            "ULTIMATE CHAMPION!",
            160,
            154,
            8.5,
            "#896325"
        );

    } else {

        drawText(
            won
                ? "ADVENTURE COMPLETE!"
                : "TRY AGAIN!",

            160,
            154,
            10,
            "#65472F",
            700
        );
    }

    drawText(
        "PRESS TO PLAY AGAIN",
        160,
        169,
        9,
        "#354E26",
        700
    );
}


// ==================================================
// 48. PHYSICAL GAME FEEDBACK
// ==================================================

function gameFeedback(event) {

    console.log(
        "Game event:", event,
        "Lives:", player.lives,
        "Mode:", difficulty.name,
        "Controller:", handedness
    );

    // Gameplay starts
    // White LED and green LED turn on
    if (event === "start") {

        sendCommand("S");
    }

    // Collect an item
    else if (event === "collect") {

        sendCommand("C");
    }

    // Bark sound
    else if (event === "bark") {

        sendCommand("B");
    }

    // Damage sound and health LED
    else if (event === "damage") {

        sendCommand(
            String(player.lives) + "D"
        );
    }

    // Healing sound and health LED
    else if (event === "heal") {

        sendCommand(
            String(player.lives) + "H"
        );
    }

    // Victory sound
    // All LEDs turn off
    else if (event === "win") {

        sendCommand("W");
    }

    // Game-over sound
    // All LEDs turn off
    else if (event === "gameover") {

        sendCommand("G");
    }
}


// ==================================================
// 49. GAME SCREEN TRANSITIONS
// ==================================================

function advanceGame() {

    // TITLE -> CONTROLLER ORIENTATION
    if (gameState === "title") {

        showOrientationMenu("intro");
    }

    // CONTROLLER ORIENTATION -> INTRO
    else if (gameState === "orientation") {

        confirmHand();
    }

    // INTRO -> DIFFICULTY SELECTION
    else if (gameState === "intro") {

        showDifficultyMenu();
    }

    // DIFFICULTY -> TUTORIAL
    else if (gameState === "difficulty") {

        confirmMode();
    }

    // TUTORIAL -> GAMEPLAY
    else if (gameState === "tutorial") {

        startGame();
    }

    // RESULTS -> CONTROLLER ORIENTATION
    // The intro will not repeat during replay.
    else if (
        gameState === "win" ||
        gameState === "gameover"
    ) {

        showOrientationMenu("difficulty");
    }
}


// ==================================================
// 50. WEBSITE BUTTONS
// ==================================================

startButton.addEventListener("click", function() {

    if (gameState === "playing") {

        // Restart and allow players
        // to change controller orientation.
        showOrientationMenu("difficulty");

    } else {

        advanceGame();
    }

    startButton.blur();
});

connectButton.addEventListener("click", function() {

    connectButton.blur();

    if (controllerConnected) {

        closeArduino();

    } else {

        connectArduino();
    }
});


// ==================================================
// 51. MOUSE MENU SELECTION
// ==================================================

canvas.addEventListener("click", function(event) {

    if (
        gameState !== "difficulty" &&
        gameState !== "orientation"
    ) {

        return;
    }

    const rect =
        canvas.getBoundingClientRect();

    const borderX = canvas.clientLeft;
    const borderY = canvas.clientTop;

    // Convert mouse coordinates to game coordinates
    const x =
        (event.clientX - rect.left - borderX) *
        VIEW_WIDTH / canvas.clientWidth;

    const y =
        (event.clientY - rect.top - borderY) *
        VIEW_HEIGHT / canvas.clientHeight;

    // Controller orientation selection
    if (gameState === "orientation") {

        if (y >= 53 && y <= 155) {

            // Left-handed option
            if (x >= 27 && x <= 156) {

                selectedHand = 0;
            }

            // Right-handed option
            else if (x >= 164 && x <= 293) {

                selectedHand = 1;
            }
        }

        return;
    }

    // Difficulty selection
    if (gameState === "difficulty") {

        if (x < 29 || x > 291) {
            return;
        }

        for (let i = 0; i < modes.length; i++) {

            const top = 49 + i * 39;

            if (y >= top && y <= top + 35) {

                selectedMode = i;

                return;
            }
        }
    }
});


// ==================================================
// 52. MAIN GAME LOOP
// ==================================================

function gameLoop(timestamp) {

    // Calculate time between animation frames
    const dt = lastTime === 0
        ? 0
        : Math.min(
            (timestamp - lastTime) / 1000,
            0.05
        );

    lastTime = timestamp;

    // Maintain high-resolution rendering
    ctx.setTransform(
        RENDER_SCALE,
        0,
        0,
        RENDER_SCALE,
        0,
        0
    );

    // Clear the game screen
    ctx.clearRect(
        0,
        0,
        VIEW_WIDTH,
        VIEW_HEIGHT
    );

    // Title screen
    if (gameState === "title") {

        drawTitle();
    }

    // NEW: controller orientation screen
    else if (gameState === "orientation") {

        updateOrientationMenu();

        drawOrientationMenu();
    }

    // Opening movie
    else if (gameState === "intro") {

        drawIntro();
    }

    // Difficulty selection screen
    else if (gameState === "difficulty") {

        updateDifficultyMenu();

        drawDifficultyMenu();
    }

    // Tutorial screen
    else if (gameState === "tutorial") {

        drawTutorial();
    }

    // Active gameplay
    else if (gameState === "playing") {

        // Check Ultimate Mode countdown
        if (
            difficulty.timeLimit > 0 &&
            getRemainingTime() <= 0
        ) {

            endReason = "time";

            finishGame(false);

            drawEndScreen(false);

        } else {

            updatePlayer(dt);

            checkCollectibles();

            if (gameState === "playing") {

                updateEnemies(dt);

                updateCamera(dt);
            }

            if (gameState === "playing") {

                drawGameplay();

            } else {

                drawEndScreen(
                    gameState === "win"
                );
            }
        }
    }

    // Victory screen
    else if (gameState === "win") {

        drawEndScreen(true);
    }

    // Game-over screen
    else if (gameState === "gameover") {

        drawEndScreen(false);
    }

    // Continue animation
    requestAnimationFrame(gameLoop);
}


// ==================================================
// 53. INITIALIZE GAME
// ==================================================

connectionStatus.textContent = "Keyboard Mode";

// Generate the outdoor game world
generateWorld();

// Load the high-resolution retro font
if (document.fonts) {

    document.fonts.load(
        '12px "Press Start 2P"'
    ).catch(() => {});
}

// Start the animation loop
requestAnimationFrame(gameLoop);
