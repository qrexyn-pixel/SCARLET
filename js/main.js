
/* =================================
   SCARLET: THE LOST REALMS
   Four-Direction Character System
================================= */

// 1. Prepare the game container

const gameContainer = document.getElementById("game-container");

if (!gameContainer) {
    throw new Error("Game container was not found!");
}

gameContainer.innerHTML = "";

// 2. Create the canvas

const canvas = document.createElement("canvas");
const ctx = canvas.getContext("2d");

ctx.imageSmoothingEnabled = false;
gameContainer.appendChild(canvas);

// 3. Load Scarlet's four-view sprite sheet

const scarletImage = new Image();

scarletImage.src = "js/scarlet-four-views.png";

const directions = {
    down: 0,
    left: 1,
    right: 2,
    up: 3
};

let spriteFrames = [];

// Find the visible character inside each section
// of the sprite sheet.

function prepareSprites() {

    const panelWidth = Math.floor(
        scarletImage.naturalWidth / 4
    );

    const sheetHeight = scarletImage.naturalHeight;

    const scanCanvas = document.createElement("canvas");
    const scanCtx = scanCanvas.getContext("2d");

    scanCanvas.width = scarletImage.naturalWidth;
    scanCanvas.height = sheetHeight;

    scanCtx.drawImage(scarletImage, 0, 0);

    const pixels = scanCtx.getImageData(
        0, 0,
        scanCanvas.width,
        scanCanvas.height
    ).data;

    spriteFrames = [];

    for (let frame = 0; frame < 4; frame++) {

        const startX = frame * panelWidth;

        let minX = panelWidth;
        let minY = sheetHeight;
        let maxX = -1;
        let maxY = -1;

        for (let y = 0; y < sheetHeight; y++) {

            for (let x = 0; x < panelWidth; x++) {

                const pixelIndex =
                    ((y * scanCanvas.width) + startX + x) * 4;

                const alpha = pixels[pixelIndex + 3];

                if (alpha > 10) {

                    minX = Math.min(minX, x);
                    minY = Math.min(minY, y);

                    maxX = Math.max(maxX, x);
                    maxY = Math.max(maxY, y);
                }
            }
        }

        if (maxX >= minX && maxY >= minY) {

            spriteFrames.push({
                x: startX + minX,
                y: minY,
                width: maxX - minX + 1,
                height: maxY - minY + 1
            });

        } else {

            console.error("Could not find sprite frame:", frame);
        }
    }

    console.log("Scarlet's four directions loaded!");
}

scarletImage.onload = prepareSprites;

scarletImage.onerror = function() {
    console.error("Could not load js/scarlet-four-views.png");
};

// 4. Set up the game world

const world = {
    width: 480,
    height: 320
};

const scarlet = {
    x: 240,
    y: 160,
    speed: 2.5,
    drawHeight: 112,
    direction: "down"
};

// 5. Resize the game

function resizeGame() {

    const screenWidth = gameContainer.clientWidth;
    const screenHeight = gameContainer.clientHeight;

    if (!screenWidth || !screenHeight) return;

    world.height = 320;

    world.width = Math.round(
        world.height * screenWidth / screenHeight
    );

    canvas.width = world.width;
    canvas.height = world.height;

    ctx.imageSmoothingEnabled = false;

    scarlet.x = Math.min(
        world.width - 40,
        Math.max(40, scarlet.x)
    );
}

window.addEventListener("resize", resizeGame);

resizeGame();

// 6. Landscape reminder

const rotateMessage = document.createElement("div");

rotateMessage.id = "rotate-message";

rotateMessage.textContent =
    "Please turn your phone sideways to play!";

document.body.appendChild(rotateMessage);

// 7. Keyboard controls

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

    resetJoystick();
});

// 8. Create the joystick

const joystick = document.createElement("div");

joystick.id = "joystick";

joystick.style.position = "absolute";
joystick.style.left = "24px";
joystick.style.bottom = "24px";
joystick.style.width = "140px";
joystick.style.height = "140px";
joystick.style.borderRadius = "50%";
joystick.style.background = "rgba(20, 30, 45, 0.75)";
joystick.style.border = "3px solid #e9c879";
joystick.style.boxShadow =
    "inset 0 0 0 12px rgba(255,255,255,0.06)";
joystick.style.touchAction = "none";
joystick.style.userSelect = "none";
joystick.style.zIndex = "10";

// 9. Create the joystick knob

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

// 10. Joystick movement

let joystickX = 0;
let joystickY = 0;

const maxDistance = 42;

function moveJoystick(event) {

    const rect = joystick.getBoundingClientRect();

    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    let dx = event.clientX - centerX;
    let dy = event.clientY - centerY;

    const distance = Math.hypot(dx, dy);

    if (distance > maxDistance) {

        dx = dx / distance * maxDistance;
        dy = dy / distance * maxDistance;
    }

    joystickX = dx / maxDistance;
    joystickY = dy / maxDistance;

    knob.style.transform =
        `translate(${dx}px, ${dy}px)`;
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

// 11. Draw the forest

function drawForest() {

    ctx.fillStyle = "#526e59";

    ctx.fillRect(
        0, 0,
        world.width,
        world.height
    );

    for (let x = 0; x < world.width; x += 32) {

        for (let y = 0; y < world.height; y += 32) {

            ctx.fillStyle = "#607b64";
            ctx.fillRect(x, y, 30, 30);

            ctx.fillStyle = "#789071";
            ctx.fillRect(x + 5, y + 7, 4, 4);
        }
    }

    const treeCount = Math.ceil(world.width / 65);

    for (let i = 0; i < treeCount; i++) {

        const x = 25 + (
            (i * 67) % Math.max(60, world.width - 45)
        );

        const y = 25 + ((i * 43) % 250);

        ctx.fillStyle = "#493c36";
        ctx.fillRect(x, y, 12, 20);

        ctx.fillStyle = "#31533e";
        ctx.fillRect(x - 8, y - 12, 28, 18);
    }
}

// 12. Draw Scarlet facing the correct direction

function drawScarlet() {

    if (spriteFrames.length !== 4) {
        return;
    }

    const frameIndex = directions[scarlet.direction];

    const frame = spriteFrames[frameIndex];

    if (!frame) return;

    const drawWidth =
        scarlet.drawHeight * frame.width / frame.height;

    ctx.drawImage(
        scarletImage,

        frame.x,
        frame.y,
        frame.width,
        frame.height,

        Math.round(scarlet.x - drawWidth / 2),
        Math.round(scarlet.y - scarlet.drawHeight / 2),

        Math.round(drawWidth),
        scarlet.drawHeight
    );
}

// 13. Update movement and direction

function update() {

    let moveX = joystickX;
    let moveY = joystickY;

    // Keyboard movement

    if (keys["a"] || keys["arrowleft"]) moveX -= 1;
    if (keys["d"] || keys["arrowright"]) moveX += 1;
    if (keys["w"] || keys["arrowup"]) moveY -= 1;
    if (keys["s"] || keys["arrowdown"]) moveY += 1;

    // Choose the direction Scarlet faces

    if (Math.abs(moveX) > Math.abs(moveY)) {

        if (moveX < -0.15) {
            scarlet.direction = "left";
        }

        if (moveX > 0.15) {
            scarlet.direction = "right";
        }

    } else {

        if (moveY < -0.15) {
            scarlet.direction = "up";
        }

        if (moveY > 0.15) {
            scarlet.direction = "down";
        }
    }

    // Normalize diagonal movement

    const length = Math.hypot(moveX, moveY);

    if (length > 1) {

        moveX /= length;
        moveY /= length;
    }

    scarlet.x += moveX * scarlet.speed;
    scarlet.y += moveY * scarlet.speed;

    // Keep Scarlet inside the game

    scarlet.x = Math.max(
        40,
        Math.min(world.width - 40, scarlet.x)
    );

    scarlet.y = Math.max(
        60,
        Math.min(world.height - 60, scarlet.y)
    );
}

// 14. Game loop

function gameLoop() {

    update();

    drawForest();

    drawScarlet();

    requestAnimationFrame(gameLoop);
}

// 15. Start the game

gameLoop();
