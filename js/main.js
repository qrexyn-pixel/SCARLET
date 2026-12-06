
/* =================================
   SCARLET: THE LOST REALMS
   Landscape Game Engine
================================= */

// 1. Find the game container

const gameContainer = document.getElementById("game-container");

// 2. Prepare the game container

gameContainer.innerHTML = "";

gameContainer.style.position = "relative";
gameContainer.style.display = "block";
gameContainer.style.width = "100%";
gameContainer.style.maxWidth = "960px";
gameContainer.style.minHeight = "0";
gameContainer.style.padding = "0";
gameContainer.style.margin = "20px auto";
gameContainer.style.aspectRatio = "3 / 2";
gameContainer.style.overflow = "hidden";

// 3. Create the game canvas

const canvas = document.createElement("canvas");
const ctx = canvas.getContext("2d");

canvas.width = 480;
canvas.height = 320;

canvas.style.display = "block";
canvas.style.width = "100%";
canvas.style.height = "100%";
canvas.style.imageRendering = "pixelated";
canvas.style.touchAction = "none";

gameContainer.appendChild(canvas);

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

    const key = event.key.toLowerCase();

    if (["arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) {
        event.preventDefault();
    }

    keys[key] = true;
});

window.addEventListener("keyup", function(event) {
    keys[event.key.toLowerCase()] = false;
});

// 6. Create the joystick base

const joystick = document.createElement("div");

joystick.style.position = "absolute";
joystick.style.left = "20px";
joystick.style.bottom = "20px";
joystick.style.width = "120px";
joystick.style.height = "120px";
joystick.style.borderRadius = "50%";
joystick.style.background = "rgba(30, 40, 55, 0.75)";
joystick.style.border = "3px solid #e9c879";
joystick.style.touchAction = "none";
joystick.style.userSelect = "none";
joystick.style.zIndex = "10";

gameContainer.appendChild(joystick);

// 7. Create the joystick knob

const knob = document.createElement("div");

knob.style.position = "absolute";
knob.style.width = "46px";
knob.style.height = "46px";
knob.style.left = "37px";
knob.style.top = "37px";
knob.style.borderRadius = "50%";
knob.style.background = "#e9c879";
knob.style.border = "3px solid #ffffff";
knob.style.pointerEvents = "none";

joystick.appendChild(knob);

// 8. Joystick movement values

let joystickX = 0;
let joystickY = 0;

const joystickRadius = 48;

function moveJoystick(event) {

    const rect = joystick.getBoundingClientRect();

    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    let dx = event.clientX - centerX;
    let dy = event.clientY - centerY;

    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > joystickRadius) {
        dx = (dx / distance) * joystickRadius;
        dy = (dy / distance) * joystickRadius;
    }

    joystickX = dx / joystickRadius;
    joystickY = dy / joystickRadius;

    knob.style.left = (60 + dx - 23) + "px";
    knob.style.top = (60 + dy - 23) + "px";
}

function resetJoystick() {

    joystickX = 0;
    joystickY = 0;

    knob.style.left = "37px";
    knob.style.top = "37px";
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

joystick.addEventListener("pointerup", function(event) {

    resetJoystick();

});

joystick.addEventListener("pointercancel", resetJoystick);

// 9. Draw the forest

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

// 10. Draw Scarlet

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

// 11. Update Scarlet's movement

function update() {

    let moveX = joystickX;
    let moveY = joystickY;

    // Add keyboard movement

    if (keys["a"] || keys["arrowleft"]) moveX -= 1;
    if (keys["d"] || keys["arrowright"]) moveX += 1;
    if (keys["w"] || keys["arrowup"]) moveY -= 1;
    if (keys["s"] || keys["arrowdown"]) moveY += 1;

    // Normalize diagonal movement

    const length = Math.sqrt(moveX * moveX + moveY * moveY);

    if (length > 1) {
        moveX /= length;
        moveY /= length;
    }

    scarlet.x += moveX * scarlet.speed;
    scarlet.y += moveY * scarlet.speed;

    // Keep Scarlet inside the screen

    scarlet.x = Math.max(12, Math.min(468, scarlet.x));
    scarlet.y = Math.max(16, Math.min(300, scarlet.y));
}

// 12. Main game loop

function gameLoop() {

    update();

    drawForest();

    drawScarlet();

    requestAnimationFrame(gameLoop);
}

// 13. Start the game

gameLoop();
