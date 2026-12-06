
/* =================================
   SCARLET: THE LOST REALMS
   Main Game Engine
================================= */

// 1. Find our game container

const gameContainer = document.getElementById("game-container");

// 2. Prepare the game canvas

const canvas = document.createElement("canvas");
const ctx = canvas.getContext("2d");

canvas.width = 480;
canvas.height = 320;

canvas.style.width = "100%";
canvas.style.maxWidth = "720px";
canvas.style.height = "auto";
canvas.style.imageRendering = "pixelated";
canvas.style.touchAction = "none";

gameContainer.innerHTML = "";
gameContainer.style.display = "flex";
gameContainer.style.flexDirection = "column";
gameContainer.style.gap = "15px";

gameContainer.appendChild(canvas);

// 3. Scarlet's starting position

const scarlet = {
    x: 240,
    y: 160,
    speed: 2,
    size: 16
};

// 4. Keyboard controls

const keys = {};

window.addEventListener("keydown", function(event) {
    const key = event.key.toLowerCase();

    if (["arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) {
        event.preventDefault();
    }

    keys[key] = true;
});

window.addEventListener("keyup", function(event) {
    keys[event.key.toLowerCase()] = false;
});

// 5. Create mobile controls

const controls = document.createElement("div");

controls.style.display = "grid";
controls.style.gridTemplateColumns = "repeat(3, 55px)";
controls.style.gridTemplateRows = "repeat(2, 55px)";
controls.style.gap = "6px";
controls.style.justifyContent = "center";
controls.style.margin = "10px auto";

gameContainer.appendChild(controls);

// Create a directional button

function createButton(symbol, key, column, row) {

    const button = document.createElement("button");

    button.type = "button";
    button.textContent = symbol;
    button.setAttribute("aria-label", "Move " + key);

    button.style.width = "55px";
    button.style.height = "55px";
    button.style.fontSize = "24px";
    button.style.fontWeight = "bold";
    button.style.color = "#ffffff";
    button.style.backgroundColor = "#394b65";
    button.style.border = "2px solid #e9c879";
    button.style.borderRadius = "10px";
    button.style.gridColumn = column;
    button.style.gridRow = row;
    button.style.touchAction = "none";
    button.style.userSelect = "none";

    // Start moving when pressed

    button.addEventListener("pointerdown", function(event) {
        event.preventDefault();
        keys[key] = true;
        button.style.backgroundColor = "#607b64";
    });

    // Stop moving when released

    function stopMoving(event) {
        event.preventDefault();
        keys[key] = false;
        button.style.backgroundColor = "#394b65";
    }

    button.addEventListener("pointerup", stopMoving);
    button.addEventListener("pointercancel", stopMoving);
    button.addEventListener("lostpointercapture", stopMoving);

    button.addEventListener("contextmenu", function(event) {
        event.preventDefault();
    });

    controls.appendChild(button);
}

// Directional buttons

createButton("↑", "arrowup", 2, 1);
createButton("←", "arrowleft", 1, 2);
createButton("↓", "arrowdown", 2, 2);
createButton("→", "arrowright", 3, 2);

// 6. Draw the forest

function drawForest() {

    ctx.fillStyle = "#526e59";
    ctx.fillRect(0, 0, 480, 320);

    // Grass details

    for (let x = 0; x < 480; x += 32) {
        for (let y = 0; y < 320; y += 32) {

            ctx.fillStyle = "#607b64";
            ctx.fillRect(x, y, 30, 30);

            ctx.fillStyle = "#789071";
            ctx.fillRect(x + 5, y + 7, 4, 4);
        }
    }

    // Trees

    for (let i = 0; i < 8; i++) {

        let x = (i * 67) % 460;
        let y = (i * 43) % 290;

        ctx.fillStyle = "#493c36";
        ctx.fillRect(x, y, 12, 20);

        ctx.fillStyle = "#31533e";
        ctx.fillRect(x - 8, y - 12, 28, 18);
    }
}

// 7. Draw Scarlet

function drawScarlet() {

    const x = scarlet.x;
    const y = scarlet.y;

    // Body

    ctx.fillStyle = "#873f50";
    ctx.fillRect(x - 8, y - 2, 16, 14);

    // Face

    ctx.fillStyle = "#e8bd9a";
    ctx.fillRect(x - 6, y - 11, 12, 10);

    // Red hair

    ctx.fillStyle = "#c7434f";
    ctx.fillRect(x - 8, y - 14, 16, 7);

    // Green eyes

    ctx.fillStyle = "#54a66a";
    ctx.fillRect(x - 4, y - 7, 3, 3);
    ctx.fillRect(x + 2, y - 7, 3, 3);

    // Boots

    ctx.fillStyle = "#302b39";
    ctx.fillRect(x - 7, y + 11, 5, 4);
    ctx.fillRect(x + 3, y + 11, 5, 4);
}

// 8. Move Scarlet

function update() {

    if (keys["w"] || keys["arrowup"]) {
        scarlet.y -= scarlet.speed;
    }

    if (keys["s"] || keys["arrowdown"]) {
        scarlet.y += scarlet.speed;
    }

    if (keys["a"] || keys["arrowleft"]) {
        scarlet.x -= scarlet.speed;
    }

    if (keys["d"] || keys["arrowright"]) {
        scarlet.x += scarlet.speed;
    }

    // Keep Scarlet inside the screen

    scarlet.x = Math.max(12, Math.min(468, scarlet.x));
    scarlet.y = Math.max(16, Math.min(300, scarlet.y));
}

// 9. Draw everything

function gameLoop() {

    update();

    drawForest();

    drawScarlet();

    requestAnimationFrame(gameLoop);
}

// 10. Start the game

gameLoop();
