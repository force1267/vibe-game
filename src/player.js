class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 32;
        this.height = 32;
        this.speed = 400; // Speed in pixels per second
        this.health = 100;
        this.lastShotTime = 0;
        this.shotCooldown = 250; // Milliseconds between shots
        this.shouldDelete = false;
    }

    update(deltaTime) {
        if (this.shouldDelete) return;

        // Movement
        const moveDistance = (this.speed * deltaTime) / 1000; // Convert to pixels per frame
        
        if (Globals.keys['KeyW'] || Globals.keys['ArrowUp']) this.y -= moveDistance;
        if (Globals.keys['KeyS'] || Globals.keys['ArrowDown']) this.y += moveDistance;
        if (Globals.keys['KeyA'] || Globals.keys['ArrowLeft']) this.x -= moveDistance;
        if (Globals.keys['KeyD'] || Globals.keys['ArrowRight']) this.x += moveDistance;
        
        // Keep player in bounds
        this.x = Math.max(0, Math.min(W - this.width, this.x));
        this.y = Math.max(0, Math.min(H - this.height, this.y));
        
        // Shooting
        if (Globals.mouseClick) {
            const currentTime = Date.now();
            if (currentTime - this.lastShotTime >= this.shotCooldown) {
                // Calculate player's center point
                const playerCenterX = this.x + this.width / 2;
                const playerCenterY = this.y + this.height / 2;
                
                // Calculate angle from player's center to crosshair position
                const angle = Math.atan2(
                    Globals.crosshair.y - playerCenterY,
                    Globals.crosshair.x - playerCenterX
                );
                
                // Spawn bullet from player's center
                world.push(new Bullet(playerCenterX, playerCenterY, angle));
                this.lastShotTime = currentTime;
            }
        }
    }

    draw(ctx) {
        ctx.fillStyle = Globals.difficulty === "normal" ? '#00ff00' : '#00ffff';
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }

    deleted() {
        return this.shouldDelete;
    }

    collidesWith(other) {
        if (other instanceof Enemy) {
            this.shouldDelete = true;
            Globals.player = null; // Remove player reference when dead
        }
    }
} 