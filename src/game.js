// Global variables
const W = 1200; // Canvas width
const H = 1200; // Canvas height
const TPS = 128; // Ticks per second
const TICK_INTERVAL = 1000 / TPS; // Time between ticks in milliseconds

const Globals = {
    player: null,
    crosshair: null,
    keys: {},
    mouseClick: false,
    mouseX: 0,
    mouseY: 0,
    lastTickTime: 0,
    isPaused: false,
    difficulty: "normal" // Can be "normal" or "easy"
};

let canvas;
let ctx;
let world = [];

function initGame() {
    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d');
    canvas.width = W;
    canvas.height = H;
    
    // Add collision system
    const collisionSystem = new Collision();
    collisionSystem.addCheckByType(Bullet, Enemy);
    collisionSystem.addCheckByType(Player, Enemy);
    world.push(collisionSystem);
    
    // Create player and add to world
    Globals.player = new Player(W / 2, H / 2);
    world.push(Globals.player);
    
    // Create and add crosshair
    Globals.crosshair = new Crosshair();
    world.push(Globals.crosshair);
    
    // Add spawners for each side
    const spawn_interval = 7000;
    world.push(new Spawner(Math.random() * W, -20, spawn_interval));  // Top
    world.push(new Spawner(W + 20, Math.random() * H, spawn_interval));  // Right
    world.push(new Spawner(Math.random() * W, H + 20, spawn_interval));  // Bottom
    world.push(new Spawner(-20, Math.random() * H, spawn_interval));  // Left
    
    setupEventListeners();
    startGameLoops();
}

function setupEventListeners() {
    window.addEventListener('keydown', (e) => {
        Globals.keys[e.code] = true;
        if (e.code === 'KeyP') {
            Globals.isPaused = !Globals.isPaused;
        }
        if (e.code === 'KeyI') {
            Globals.difficulty = Globals.difficulty === "normal" ? "easy" : "normal";
        }
    });
    window.addEventListener('keyup', (e) => Globals.keys[e.code] = false);
    
    // Mouse events
    function updateMousePosition(e) {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        
        if (document.pointerLockElement === canvas) {
            // When pointer is locked, use movementX/Y to update position
            Globals.mouseX += e.movementX * scaleX;
            Globals.mouseY += e.movementY * scaleY;
            
            // Keep the crosshair within canvas bounds
            Globals.mouseX = Math.max(0, Math.min(W, Globals.mouseX));
            Globals.mouseY = Math.max(0, Math.min(H, Globals.mouseY));
        } else {
            // When pointer is not locked, use absolute coordinates
            Globals.mouseX = (e.clientX - rect.left) * scaleX;
            Globals.mouseY = (e.clientY - rect.top) * scaleY;
        }
    }
    
    canvas.addEventListener('mousedown', (e) => {
        Globals.mouseClick = true;
        updateMousePosition(e);
        
        // Only request pointer lock if we're not already locked
        if (document.pointerLockElement !== canvas) {
            canvas.requestPointerLock().catch(err => {
                // Silently handle the error - this prevents the uncaught promise rejection
                console.log('Pointer lock request failed:', err);
            });
        }
    });
    
    canvas.addEventListener('mouseup', () => Globals.mouseClick = false);
    canvas.addEventListener('mousemove', updateMousePosition);
    
    // Handle pointer lock change
    document.addEventListener('pointerlockchange', () => {
        if (document.pointerLockElement === canvas) {
            // Pointer is locked, hide the default cursor
            canvas.style.cursor = 'none';
        } else {
            // Pointer is unlocked, show the default cursor
            canvas.style.cursor = 'default';
        }
    });
}

function update(deltaTime) {
    if (Globals.isPaused) return;
    
    // Update all world objects
    world.forEach(obj => obj.update instanceof Function && obj.update(deltaTime));
    
    // Remove deleted objects
    world = world.filter(obj => {
        if (obj.deleted instanceof Function) {
            return !obj.deleted();
        }
        return true;
    });
}

function draw() {
    // Clear canvas
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);
    
    // Draw all world objects
    world.forEach(obj => obj.draw instanceof Function && obj.draw(ctx));
    
    // Draw pause text if game is paused
    if (Globals.isPaused) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '48px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('PAUSED', W / 2, 50);
    }
}

function gameTick() {
    const currentTime = Date.now();
    const deltaTime = currentTime - Globals.lastTickTime;
    Globals.lastTickTime = currentTime;

    // If we're falling behind, cap the delta time to prevent huge jumps
    const cappedDelta = Math.min(deltaTime, TICK_INTERVAL * 2);
    
    update(cappedDelta);
    setTimeout(gameTick, TICK_INTERVAL);
}

function renderFrame() {
    draw();
    requestAnimationFrame(renderFrame);
}

function startGameLoops() {
    Globals.lastTickTime = Date.now();
    gameTick(); // Start the game logic loop
    renderFrame(); // Start the rendering loop
}

// Start the game when the page loads
window.onload = initGame;