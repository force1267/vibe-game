class Crosshair {
    constructor() {
        this.x = 0;
        this.y = 0;
        this.mouseX = 0;
        this.mouseY = 0;
        this.size = 20; // Size of the crosshair
        this.lineWidth = 2;
        this.color = '#ffffff';
        
        // Aim assist properties
        this.lockedEnemy = null;
        this.lockStartTime = 0;
        this.lockDuration = 2500; // 2.5 seconds
        this.blacklistedEnemies = new Set();
        this.aimAssistDisabled = false;
        this.lastAimAssistDisableTime = 0;
        this.aimAssistDisableDuration = 2000; // 2 seconds
        this.mouseMovementThreshold = 50; // Pixels, how much mouse movement to disable aim assist
        this.lastMouseX = 0;
        this.lastMouseY = 0;
        this.aimAssistSmoothness = 0.2; // Increased from 0.2 to make following more responsive
    }

    findClosestEnemy() {
        let closestEnemy = null;
        let minDistance = Infinity;
        
        for (const obj of world) {
            if (obj instanceof Enemy && !this.blacklistedEnemies.has(obj)) {
                const dx = obj.x - this.mouseX;
                const dy = obj.y - this.mouseY;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < minDistance) {
                    minDistance = distance;
                    closestEnemy = obj;
                }
            }
        }
        
        return closestEnemy;
    }

    update(deltaTime) {
        // Store previous mouse position for movement detection
        this.lastMouseX = this.mouseX;
        this.lastMouseY = this.mouseY;
        
        // Update mouse position
        this.mouseX = Globals.mouseX;
        this.mouseY = Globals.mouseY;
        
        // Check if aim assist should be disabled due to mouse movement
        const mouseMovement = Math.sqrt(
            Math.pow(this.mouseX - this.lastMouseX, 2) + 
            Math.pow(this.mouseY - this.lastMouseY, 2)
        );
        
        if (mouseMovement > this.mouseMovementThreshold) {
            this.aimAssistDisabled = true;
            this.lastAimAssistDisableTime = Date.now();
            this.blacklistedEnemies.clear();
            this.lockedEnemy = null;
        }
        
        // Check if aim assist should be re-enabled
        if (this.aimAssistDisabled && 
            Date.now() - this.lastAimAssistDisableTime >= this.aimAssistDisableDuration) {
            this.aimAssistDisabled = false;
        }

        // Check if locked enemy still exists in the world
        if (this.lockedEnemy && !world.includes(this.lockedEnemy)) {
            this.lockedEnemy = null;
        }
        
        // Handle aim assist logic
        const hasAimAssist = !this.aimAssistDisabled && Globals.difficulty === "easy";
        const currentTime = Date.now();
        const lockExpired = this.lockedEnemy && currentTime - this.lockStartTime >= this.lockDuration;

        // If lock has expired, add to blacklist and clear the lock
        if (lockExpired) {
            this.blacklistedEnemies.add(this.lockedEnemy);
            this.lockedEnemy = null;
        }

        const hasLockedEnemy = this.lockedEnemy && !lockExpired;

        if (hasAimAssist && hasLockedEnemy) {
            const targetX = this.lockedEnemy.x + this.lockedEnemy.width / 2;
            const targetY = this.lockedEnemy.y + this.lockedEnemy.height / 2;
            
            // Smoothly move crosshair towards target
            this.x += (targetX - this.x) * this.aimAssistSmoothness;
            this.y += (targetY - this.y) * this.aimAssistSmoothness;
        } else {
            // If aim assist is disabled, no locked enemy, or not in easy mode, smoothly follow mouse
            this.x += (this.mouseX - this.x) * this.aimAssistSmoothness;
            this.y += (this.mouseY - this.y) * this.aimAssistSmoothness;

            // Try to find and lock onto a new enemy if aim assist is active
            if (hasAimAssist && !this.lockedEnemy) {
                this.lockedEnemy = this.findClosestEnemy();
                if (this.lockedEnemy) {
                    this.lockStartTime = currentTime;
                }
            }
        }
    }

    draw(ctx) {
        const halfSize = this.size / 2;
        
        // Save context state
        ctx.save();
        
        // Set line style
        ctx.strokeStyle = this.color;
        ctx.lineWidth = this.lineWidth;
        
        // Draw horizontal line
        ctx.beginPath();
        ctx.moveTo(this.x - halfSize, this.y);
        ctx.lineTo(this.x + halfSize, this.y);
        ctx.stroke();
        
        // Draw vertical line
        ctx.beginPath();
        ctx.moveTo(this.x, this.y - halfSize);
        ctx.lineTo(this.x, this.y + halfSize);
        ctx.stroke();
        
        // Restore context state
        ctx.restore();
    }
} 