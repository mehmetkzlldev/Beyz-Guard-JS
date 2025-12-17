// Arrow - Ok mermisi
import { CONFIG } from '../config.js';
import { distance, normalize } from '../utils/math.js';
import { circleCircle } from '../utils/collision.js';

export class Arrow {
    constructor() {
        this.reset();
    }
    
    init(x, y, target, damage, source = 'hero') {
        this.x = x;
        this.y = y;
        this.target = target;
        this.damage = damage;
        this.source = source;
        this.speed = CONFIG.ARROW.speed;
        this.radius = CONFIG.ARROW.radius;
        this.color = CONFIG.ARROW.color;
        this.active = true;
        
        // Hedef yönü hesapla
        if (target) {
            const dir = normalize(target.x - x, target.y - y);
            this.vx = dir.x * this.speed;
            this.vy = dir.y * this.speed;
            this.angle = Math.atan2(dir.y, dir.x);
        }
        
        return this;
    }
    
    reset() {
        this.x = 0;
        this.y = 0;
        this.vx = 0;
        this.vy = 0;
        this.target = null;
        this.damage = 0;
        this.source = null;
        this.active = false;
        this.angle = 0;
    }
    
    update(dt, enemies) {
        if (!this.active) return null;
        
        // Hareket
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        
        // Ekran dışı kontrolü
        if (this.x < -50 || this.x > CONFIG.CANVAS_WIDTH + 50 ||
            this.y < -50 || this.y > CONFIG.CANVAS_HEIGHT + 50) {
            this.active = false;
            return null;
        }
        
        // Düşman çarpışma kontrolü
        for (const enemy of enemies) {
            if (enemy.state === 'DEAD' || !enemy.active) continue;
            
            if (circleCircle(this.x, this.y, this.radius, enemy.x, enemy.y, enemy.radius)) {
                const killed = enemy.takeDamage(this.damage);
                this.active = false;
                return killed ? enemy : null;
            }
        }
        
        return null;
    }
    
    draw(ctx) {
        if (!this.active) return;
        
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        
        // Ok gövdesi
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.moveTo(10, 0);
        ctx.lineTo(-6, -4);
        ctx.lineTo(-4, 0);
        ctx.lineTo(-6, 4);
        ctx.closePath();
        ctx.fill();
        
        // Parlama efekti
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 5;
        ctx.fill();
        
        ctx.restore();
    }
}

