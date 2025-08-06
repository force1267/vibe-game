class Enemy {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 24;
        this.height = 24;
        this.speed = 120; // Speed in pixels per second
        this.health = 50;
        this.createdAt = Date.now();
        this.shouldDelete = false;
    }

    update(deltaTime) {
        const player = Globals.player;
        if (!player) return; // Don't move if player is dead
        
        const dx = player.x - this.x;
        const dy = player.y - this.y;
        const distance = Utils.distance(this.x, this.y, player.x, player.y);
        
        if (distance > 0) {
            const moveDistance = (this.speed * deltaTime) / 1000; // Convert to pixels per frame
            this.x += (dx / distance) * moveDistance;
            this.y += (dy / distance) * moveDistance;
        }
    }

    draw(ctx) {
        ctx.fillStyle = '#ff0000';
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }

    deleted() {
        return this.shouldDelete || this.createdAt < Date.now() - 10000;
    }

    collidesWith(other) {
        if (other instanceof Bullet) {
            this.shouldDelete = true;
        }
        // No need to handle Player collision here as the Player will handle it
    }
}

class Spawner {
    constructor(x, y, spawnInterval = 1000, spawnChance = 0.3) {
        this.x = x;
        this.y = y;
        this.lastSpawnTime = Date.now();
        this.spawnInterval = spawnInterval;
        this.spawnChance = spawnChance;
        this.retryFraction = 0.2; // Try again after 20% of the interval if spawn fails
    }

    update(deltaTime) {
        if (!Globals.player) return; // Don't spawn if player is dead
        
        const currentTime = Date.now();
        if (currentTime - this.lastSpawnTime >= this.spawnInterval) {
            if (Math.random() < this.spawnChance) {
                let newEnemy = new Enemy(this.x, this.y);
                world.push(newEnemy);
                this.lastSpawnTime = currentTime;
            } else {
                // If spawn fails, try again after a fraction of the interval
                this.lastSpawnTime = currentTime - (this.spawnInterval * (1 - this.retryFraction));
            }
        }
    }
}