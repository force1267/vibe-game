class Collision {
    constructor() {
        this.checks = []
    }

    // recieves two types (classes) and add checks for them
    addCheckByType(LeftType, RightType) {
        const check = {
            leftType: LeftType,
            rightType: RightType,
            isTypeCheck: true
        };
        this.checks.push(check);
        return check;
    }

    // recieves two objects (instances) and add checks just for theses two objects
    addCheck(left, right) {
        const check = {
            left: left,
            right: right,
            isTypeCheck: false
        };
        this.checks.push(check);
        return check;
    }

    removeCheck(checkInstance) {
        const index = this.checks.indexOf(checkInstance);
        if (index !== -1) {
            this.checks.splice(index, 1);
        }
    }

    // game tick update
    update() {
        for (const check of this.checks) {
            if (check.isTypeCheck) {
                // Type-based collision check
                const leftObjects = world.filter(obj => obj instanceof check.leftType);
                const rightObjects = world.filter(obj => obj instanceof check.rightType);
                
                for (const left of leftObjects) {
                    for (const right of rightObjects) {
                        if (this.checkCollision(left, right)) {
                            if (left.collidesWith instanceof Function) {
                                left.collidesWith(right);
                            }
                            if (right.collidesWith instanceof Function) {
                                right.collidesWith(left);
                            }
                        }
                    }
                }
            } else {
                // Instance-based collision check
                if (this.checkCollision(check.left, check.right)) {
                    if (check.left.collidesWith instanceof Function) {
                        check.left.collidesWith(check.right);
                    }
                    if (check.right.collidesWith instanceof Function) {
                        check.right.collidesWith(check.left);
                    }
                }
            }
        }
    }

    // Helper method to check collision between two objects
    checkCollision(obj1, obj2) {
        return obj1.x < obj2.x + obj2.width &&
               obj1.x + obj1.width > obj2.x &&
               obj1.y < obj2.y + obj2.height &&
               obj1.y + obj1.height > obj2.y;
    }
}