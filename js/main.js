
/* =================================
   SCARLET: THE LOST REALMS
   Main Game Engine
================================= */

// 1. Find our game container

const gameContainer = document.getElementById("game-container");

// 2. Create the game canvas

const canvas = document.createElement("canvas");
const ctx = canvas.getContext("2d");

canvas.width = 480;
canvas.height = 320;

gameContainer.innerHTML = "";
gameContainer.appendChild(canvas);

// 3. Make the canvas responsive

canvas.style.width = "100%";
canvas.style.height = "100%";
canvas.style.imageRendering = "pixelated";

// 4. Scarlet's starting position

const scarlet = {
    x: 240,
    y: 160,
    speed: 2,
    size: 16
};

// 5. Keyboard controls

const keys = {};

window.addEventListener("keydown", function(event) {
    keys[event.key.toLowerCase()] = true;
});

window.addEventListener("keyup", function(event) {
    keys[event.key.toLowerCase()] = false;
});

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

// 7. Draw temporary Scarlet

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
