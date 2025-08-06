class Bullet {
    constructor(x, y, angle) {
        this.x = x;
        this.y = y;
        this.angle = angle;
        this.speed = 800; // Speed in pixels per second
        this.width = 4;
        this.height = 4;
        this.shouldDelete = false;
    }

    update(deltaTime) {
        const moveDistance = (this.speed * deltaTime) / 1000; // Convert to pixels per frame
        this.x += Math.cos(this.angle) * moveDistance;
        this.y += Math.sin(this.angle) * moveDistance;
    }

    draw(ctx) {
        ctx.fillStyle = '#ffff00';
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }

    deleted() {
        return this.shouldDelete || this.x < 0 || this.x > W || this.y < 0 || this.y > H;
    }

    collidesWith(other) {
        if (other instanceof Enemy) {
            this.shouldDelete = true;
        }
    }
} 