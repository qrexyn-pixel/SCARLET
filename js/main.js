
/* =========================================
   SCARLET: THE LOST REALMS
   Four-Direction Walking Animation
========================================= */

// 1. Prepare the game container

const gameContainer = document.getElementById("game-container");

if (!gameContainer) {
    throw new Error("Game container was not found!");
}

gameContainer.innerHTML = "";

// 2. Create the game canvas

const canvas = document.createElement("canvas");
const ctx = canvas.getContext("2d");

canvas.width = 480;
canvas.height = 320;

ctx.imageSmoothingEnabled = false;
gameContainer.appendChild(canvas);

// 3. Landscape reminder

const rotateMessage = document.createElement("div");

rotateMessage.id = "rotate-message";
rotateMessage.textContent =
    "Please turn your phone sideways to play!";

document.body.appendChild(rotateMessage);

// 4. Scarlet's settings

const scarlet = {
    x: 240,
    y: 160,
    speed: 2,
    direction: "down",
    moving: false
};

// 5. Load the walking sprite sheet

const scarletImage = new Image();
scarletImage.src = "js/scarlet-walk.png";

const sprites = {
    down: [],
    left: [],
    right: [],
    up: []
};

// Find the visible pixels in one frame

function findSpriteBounds(imageData, width, height) {

    const pixels = imageData.data;

    let minX = width;
    let minY = height;
    let maxX = -1;
    let maxY = -1;

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {

            const alpha = pixels[(y * width + x) * 4 + 3];

            if (alpha > 20) {
                minX = Math.min(minX, x);
                minY = Math.min(minY, y);
                maxX = Math.max(maxX, x);
                maxY = Math.max(maxY, y);
            }
        }
    }

    if (maxX < 0) return null;

    return {
        x: minX,
        y: minY,
        width: maxX - minX + 1,
        height: maxY - minY + 1
    };
}

// Prepare all 16 animation frames

function prepareSprites() {

    const cellWidth = scarletImage.naturalWidth / 4;
    const cellHeight = scarletImage.naturalHeight / 4;

    const temporaryCanvas = document.createElement("canvas");
    const temporaryContext = temporaryCanvas.getContext("2d");

    temporaryCanvas.width = scarletImage.naturalWidth;
    temporaryCanvas.height = scarletImage.naturalHeight;

    temporaryContext.drawImage(scarletImage, 0, 0);

    const directions = ["down", "left", "right", "up"];

    directions.forEach((direction, row) => {

        for (let column = 0; column < 4; column++) {

            const startX = Math.round(column * cellWidth);
            const endX = Math.round((column + 1) * cellWidth);

            const startY = Math.round(row * cellHeight);
            const endY = Math.round((row + 1) * cellHeight);

            const frameWidth = endX - startX;
            const frameHeight = endY - startY;

            const imageData = temporaryContext.getImageData(
                startX,
                startY,
                frameWidth,
                frameHeight
            );

            const bounds = findSpriteBounds(
                imageData,
                frameWidth,
                frameHeight
            );

            if (bounds) {
                sprites[direction].push({
                    x: startX + bounds.x,
                    y: startY + bounds.y,
                    width: bounds.width,
                    height: bounds.height
                });
            } else {
                console.error(
                    "Missing frame: " + direction + " " + column
                );
            }
        }
    });

    console.log("Scarlet's walking animations are ready!");
}

scarletImage.onload = function() {

    try {
        prepareSprites();
    } catch (error) {
        console.error("Sprite preparation failed:", error);
    }
};

scarletImage.onerror = function() {
    console.error(
        "Could not load js/scarlet-walk.png. Check the filename and folder."
    );
};

// 6. Keyboard controls

const keys = {};

window.addEventListener("keydown", function(event) {

    const key = event.key.toLowerCase();
    keys[key] = true;

    if (key.startsWith("arrow")) {
        event.preventDefault();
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

// 7. Create the mobile joystick

const joystick = document.createElement("div");

joystick.style.position = "absolute";
joystick.style.left = "24px";
joystick.style.bottom = "24px";
joystick.style.width = "140px";
joystick.style.height = "140px";
joystick.style.borderRadius = "50%";
joystick.style.background = "rgba(20, 30, 45, 0.65)";
joystick.style.border = "3px solid rgba(233, 200, 121, 0.9)";
joystick.style.boxShadow =
    "inset 0 0 0 12px rgba(255,255,255,0.06)";
joystick.style.touchAction = "none";
joystick.style.userSelect = "none";
joystick.style.zIndex = "10";

const knob = document.createElement("div");

knob.style.position = "absolute";
knob.style.width = "52px";
knob.style.height = "52px";
knob.style.left = "44px";
knob.style.top = "44px";
knob.style.borderRadius = "50%";
knob.style.background = "#e9c879";
knob.style.border = "3px solid #fff3d0";
knob.style.boxShadow = "0 3px 8px rgba(0,0,0,0.5)";
knob.style.pointerEvents = "none";

joystick.appendChild(knob);
gameContainer.appendChild(joystick);

// 8. Joystick movement

let joystickX = 0;
let joystickY = 0;

const maxDistance = 42;

function moveJoystick(event) {

    const rect = joystick.getBoundingClientRect();

    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    let dx = event.clientX - centerX;
    let dy = event.clientY - centerY;

    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > maxDistance) {
        dx = (dx / distance) * maxDistance;
        dy = (dy / distance) * maxDistance;
    }

    joystickX = dx / maxDistance;
    joystickY = dy / maxDistance;

    knob.style.transform =
        "translate(" + dx + "px, " + dy + "px)";
}

function resetJoystick() {

    joystickX = 0;
    joystickY = 0;

    knob.style.transform = "translate(0px, 0px)";
}

joystick.addEventListener("pointerdown", function(event) {
    event.preventDefault();
    joystick.setPointerCapture(event.pointerId);
    moveJoystick(event);
});

joystick.addEventListener("pointermove", function(event) {

    if (joystick.hasPointerCapture(event.pointerId)) {
        event.preventDefault();
        moveJoystick(event);
    }
});

joystick.addEventListener("pointerup", resetJoystick);
joystick.addEventListener("pointercancel", resetJoystick);
joystick.addEventListener("lostpointercapture", resetJoystick);

// 9. Draw the forest

function drawForest() {

    ctx.fillStyle = "#526e59";
    ctx.fillRect(0, 0, 480, 320);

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

        const x = (i * 67) % 460;
        const y = (i * 43) % 290;

        ctx.fillStyle = "#493c36";
        ctx.fillRect(x, y, 12, 20);

        ctx.fillStyle = "#31533e";
        ctx.fillRect(x - 8, y - 12, 28, 18);
    }
}

// 10. Draw Scarlet's animation

function drawScarlet(timestamp) {

    const frames = sprites[scarlet.direction];

    if (!frames || frames.length === 0) {

        ctx.fillStyle = "#b93649";
        ctx.fillRect(scarlet.x - 8, scarlet.y - 8, 16, 16);

        return;
    }

    // Change frames while moving.
    // Use the first frame when standing still.

    const frameIndex = scarlet.moving
        ? Math.floor(timestamp / 140) % frames.length
        : 0;

    const sprite = frames[frameIndex];

    const displayHeight = 68;
    const ratio = sprite.width / sprite.height;
    const displayWidth = displayHeight * ratio;

    ctx.drawImage(
        scarletImage,
        sprite.x,
        sprite.y,
        sprite.width,
        sprite.height,
        Math.round(scarlet.x - displayWidth / 2),
        Math.round(scarlet.y - displayHeight / 2),
        Math.round(displayWidth),
        displayHeight
    );
}

// 11. Update movement and direction

function update() {

    let moveX = joystickX;
    let moveY = joystickY;

    if (keys["a"] || keys["arrowleft"]) moveX -= 1;
    if (keys["d"] || keys["arrowright"]) moveX += 1;
    if (keys["w"] || keys["arrowup"]) moveY -= 1;
    if (keys["s"] || keys["arrowdown"]) moveY += 1;

    const length = Math.sqrt(
        moveX * moveX + moveY * moveY
    );

    if (length > 1) {
        moveX /= length;
        moveY /= length;
    }

    scarlet.moving = length > 0.15;

    // Choose facing direction

    if (scarlet.moving) {

        if (Math.abs(moveX) > Math.abs(moveY)) {
            scarlet.direction = moveX < 0 ? "left" : "right";
        } else {
            scarlet.direction = moveY < 0 ? "up" : "down";
        }
    }

    // Move Scarlet

    scarlet.x += moveX * scarlet.speed;
    scarlet.y += moveY * scarlet.speed;

    // Keep Scarlet inside the game area

    scarlet.x = Math.max(20, Math.min(460, scarlet.x));
    scarlet.y = Math.max(40, Math.min(280, scarlet.y));
}

// 12. Game loop

function gameLoop(timestamp) {

    update();
    drawForest();
    drawScarlet(timestamp);

    requestAnimationFrame(gameLoop);
}

// 13. Start the game

gameLoop(0);
