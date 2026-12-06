
/* =========================================
   SCARLET: THE LOST REALMS
   Directional Sprite Movement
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

// 4. Scarlet's position and direction

const scarlet = {
    x: 240,
    y: 160,
    speed: 2,
    direction: "down"
};

// 5. Load Scarlet's four-view sprite sheet

const scarletImage = new Image();

scarletImage.src = "js/scarlet-four-views.png";

const sprites = {
    down: null,
    left: null,
    right: null,
    up: null
};

// Find the visible pixels in each sprite-sheet section.
// This assumes the PNG has a transparent background.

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

    if (maxX < 0) {
        return null;
    }

    return {
        x: minX,
        y: minY,
        width: maxX - minX + 1,
        height: maxY - minY + 1
    };
}

// Divide the image into four equal sections

function prepareSprites() {

    const sectionWidth = scarletImage.naturalWidth / 4;
    const sectionHeight = scarletImage.naturalHeight;

    const temporaryCanvas = document.createElement("canvas");
    const temporaryContext = temporaryCanvas.getContext("2d");

    temporaryCanvas.width = scarletImage.naturalWidth;
    temporaryCanvas.height = scarletImage.naturalHeight;

    temporaryContext.drawImage(scarletImage, 0, 0);

    const directions = ["down", "left", "right", "up"];

    directions.forEach((direction, index) => {

        const sectionX = Math.round(index * sectionWidth);
        const sectionEnd = Math.round((index + 1) * sectionWidth);
        const actualWidth = sectionEnd - sectionX;

        const imageData = temporaryContext.getImageData(
            sectionX,
            0,
            actualWidth,
            sectionHeight
        );

        const bounds = findSpriteBounds(
            imageData,
            actualWidth,
            sectionHeight
        );

        if (bounds) {

            sprites[direction] = {
                x: sectionX + bounds.x,
                y: bounds.y,
                width: bounds.width,
                height: bounds.height
            };

        } else {

            console.error(
                "Could not find the " + direction + " sprite."
            );
        }
    });
}

scarletImage.onload = function() {

    try {
        prepareSprites();
        console.log("Scarlet's directional sprites loaded!");
    } catch (error) {
        console.error("Could not prepare Scarlet's sprites:", error);
    }
};

scarletImage.onerror = function() {
    console.error(
        "Could not load js/scarlet-four-views.png. Check the filename and folder."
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

// 7. Create the joystick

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

// 10. Draw Scarlet using the selected direction

function drawScarlet() {

    const sprite = sprites[scarlet.direction];

    if (!sprite) {

        ctx.fillStyle = "#b93649";
        ctx.fillRect(scarlet.x - 8, scarlet.y - 8, 16, 16);

        return;
    }

    // Keep the character's height consistent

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

// 11. Update Scarlet's movement and direction

function update() {

    let moveX = joystickX;
    let moveY = joystickY;

    // Keyboard movement

    if (keys["a"] || keys["arrowleft"]) moveX -= 1;
    if (keys["d"] || keys["arrowright"]) moveX += 1;
    if (keys["w"] || keys["arrowup"]) moveY -= 1;
    if (keys["s"] || keys["arrowdown"]) moveY += 1;

    // Prevent faster diagonal movement

    const length = Math.sqrt(
        moveX * moveX + moveY * moveY
    );

    if (length > 1) {
        moveX /= length;
        moveY /= length;
    }

    // Choose the direction based on the strongest movement

    if (Math.abs(moveX) > Math.abs(moveY)) {

        if (moveX < -0.15) {
            scarlet.direction = "left";
        } else if (moveX > 0.15) {
            scarlet.direction = "right";
        }

    } else {

        if (moveY < -0.15) {
            scarlet.direction = "up";
        } else if (moveY > 0.15) {
            scarlet.direction = "down";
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

function gameLoop() {

    update();

    drawForest();

    drawScarlet();

    // Temporary direction test

    ctx.fillStyle = "#ffffff";
    ctx.font = "12px Arial";
    ctx.fillText("Facing: " + scarlet.direction, 10, 20);

    requestAnimationFrame(gameLoop);
}

// 13. Start the game

gameLoop();
