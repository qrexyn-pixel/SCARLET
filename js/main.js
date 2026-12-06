
/* =================================
   SCARLET: THE LOST REALMS
   Fullscreen Landscape Game
================================= */

// 1. Prepare the game container

const gameContainer = document.getElementById("game-container");

if (!gameContainer) {
    console.error("Game container was not found!");
    throw new Error("Missing game container");
}

gameContainer.innerHTML = "";

// 2. Create the canvas

const canvas = document.createElement("canvas");
const ctx = canvas.getContext("2d");

canvas.width = 480;
canvas.height = 320;

ctx.imageSmoothingEnabled = false;

gameContainer.appendChild(canvas);

// 3. Landscape reminder

const rotateMessage = document.createElement("div");

rotateMessage.id = "rotate-message";
rotateMessage.textContent = "Please turn your phone sideways to play!";

document.body.appendChild(rotateMessage);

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

// 6. Create the joystick base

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

// 7. Create the movable joystick knob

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

} // End of drawForest()

// 10. Draw Scarlet

function drawScarlet() {

    const x = Math.round(scarlet.x);
    const y = Math.round(scarlet.y);

    // Shadow

    ctx.fillStyle = "#293b32";
    ctx.fillRect(x - 9, y + 13, 19, 4);

    // Feline tail

    ctx.fillStyle = "#9e3849";
    ctx.fillRect(x + 6, y + 5, 5, 4);
    ctx.fillRect(x + 10, y + 2, 4, 5);
    ctx.fillRect(x + 13, y - 2, 4, 5);

    // Tail tip

    ctx.fillStyle = "#d45b67";
    ctx.fillRect(x + 13, y - 5, 4, 4);

    // Cat ears

    ctx.fillStyle = "#8e3548";
    ctx.fillRect(x - 9, y - 17, 6, 9);
    ctx.fillRect(x + 3, y - 17, 6, 9);

    // Inner ears

    ctx.fillStyle = "#e58b91";
    ctx.fillRect(x - 7, y - 14, 3, 4);
    ctx.fillRect(x + 5, y - 14, 3, 4);

    // Legs

    ctx.fillStyle = "#34303d";
    ctx.fillRect(x - 7, y + 7, 5, 8);
    ctx.fillRect(x + 2, y + 7, 5, 8);

    // Boots

    ctx.fillStyle = "#211e2a";
    ctx.fillRect(x - 8, y + 12, 6, 4);
    ctx.fillRect(x + 2, y + 12, 6, 4);

    // Adventurer outfit

    ctx.fillStyle = "#292b3b";
    ctx.fillRect(x - 9, y - 5, 18, 14);

    // Outfit details

    ctx.fillStyle = "#873f50";
    ctx.fillRect(x - 8, y - 4, 16, 5);

    // Belt

    ctx.fillStyle = "#c49b59";
    ctx.fillRect(x - 8, y + 5, 16, 2);

    // Arms

    ctx.fillStyle = "#d9a887";
    ctx.fillRect(x - 12, y - 3, 3, 9);
    ctx.fillRect(x + 9, y - 3, 3, 9);

    // Head

    ctx.fillStyle = "#e8bd9a";
    ctx.fillRect(x - 7, y - 13, 14, 11);

    // Red hair

    ctx.fillStyle = "#b93649";
    ctx.fillRect(x - 9, y - 16, 18, 6);
    ctx.fillRect(x - 9, y - 10, 4, 7);
    ctx.fillRect(x + 5, y - 10, 4, 7);

    // Hair highlight

    ctx.fillStyle = "#e05b65";
    ctx.fillRect(x - 5, y - 15, 5, 2);

    // Green eyes

    ctx.fillStyle = "#3d965d";
    ctx.fillRect(x - 5, y - 8, 3, 3);
    ctx.fillRect(x + 2, y - 8, 3, 3);

    // Eye highlights

    ctx.fillStyle = "#b9e6a9";
    ctx.fillRect(x - 4, y - 8, 1, 1);
    ctx.fillRect(x + 3, y - 8, 1, 1);

    // Hair fringe

    ctx.fillStyle = "#b93649";
    ctx.fillRect(x - 2, y - 12, 5, 3);

} // End of drawScarlet()

// 11. Update movement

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

    // Move Scarlet

    scarlet.x += moveX * scarlet.speed;
    scarlet.y += moveY * scarlet.speed;

    // Keep Scarlet inside the game area

    scarlet.x = Math.max(12, Math.min(468, scarlet.x));
    scarlet.y = Math.max(16, Math.min(300, scarlet.y));
}

// 12. Game loop

function gameLoop() {

    update();

    drawForest();

    drawScarlet();

    requestAnimationFrame(gameLoop);
}

// 13. Start the game

gameLoop();
