// Tower - İnşa edilebilir kule
import { CONFIG } from '../config.js';
import { distance } from '../utils/math.js';

export class Tower {
    constructor(x, y, slotIndex, lane) {
        this.x = x;
        this.y = y;
        this.slotIndex = slotIndex;
        this.lane = lane;
        this.radius = CONFIG.TOWER.radius;
        this.damage = CONFIG.TOWER.damage;
        this.fireRate = CONFIG.TOWER.fireRate;
        this.range = CONFIG.TOWER.range;
        this.color = CONFIG.TOWER.color;
        
        this.fireTimer = 0;
        this.target = null;
        this.targetLockTime = 0;
        this.angle = 0;
        this.active = true;
    }
    
    update(dt, enemies, createArrow) {
        if (!this.active) return;
        
        this.fireTimer += dt;
        this.targetLockTime += dt;
        
        // Hedef kontrolü
        if (this.target) {
            const dist = distance(this.x, this.y, this.target.x, this.target.y);
            if (this.target.state === 'DEAD' || dist > this.range) {
                this.target = null;
            }
        }
        
        // Yeni hedef seç
        if (!this.target && this.targetLockTime >= CONFIG.TARGETING.minLockTime) {
            this.target = this.findTarget(enemies);
            this.targetLockTime = 0;
        }
        
        // Hedefe doğru açı
        if (this.target) {
            this.angle = Math.atan2(this.target.y - this.y, this.target.x - this.x);
        }
        
        // Ateş et
        const fireInterval = 1 / this.fireRate;
        if (this.target && this.fireTimer >= fireInterval) {
            this.fireTimer = 0;
            createArrow(this.x, this.y, this.target, this.damage, 'tower');
        }
    }
    
    findTarget(enemies) {
        let best = null;
        let bestProgress = -1;
        let bestHp = Infinity;
        
        for (const enemy of enemies) {
            if (enemy.state === 'DEAD') continue;
            
            const dist = distance(this.x, this.y, enemy.x, enemy.y);
            if (dist > this.range) continue;
            
            // Aynı lane'de mi?
            // (Opsiyonel: tüm düşmanlara ateş edebilir)
            
            if (enemy.progress > bestProgress || 
                (enemy.progress === bestProgress && enemy.hp < bestHp)) {
                best = enemy;
                bestProgress = enemy.progress;
                bestHp = enemy.hp;
            }
        }
        
        return best;
    }
    
    draw(ctx, debug = false) {
        if (!this.active) return;
        
        // Gölge
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.ellipse(this.x + 3, this.y + this.radius, this.radius * 0.9, this.radius * 0.4, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Taban
        ctx.fillStyle = '#636e72';
        ctx.beginPath();
        ctx.ellipse(this.x, this.y + this.radius * 0.5, this.radius, this.radius * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Ana gövde
        const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.radius);
        gradient.addColorStop(0, '#dfe6e9');
        gradient.addColorStop(0.7, this.color);
        gradient.addColorStop(1, '#6c5ce7');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        
        // Kenar
        ctx.strokeStyle = '#2d3436';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // Namlu
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        
        ctx.fillStyle = '#2d3436';
        ctx.fillRect(0, -3, this.radius + 10, 6);
        
        ctx.restore();
        
        // "T" işareti
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('T', this.x, this.y);
        
        if (debug) {
            // Menzil
            ctx.strokeStyle = 'rgba(162, 155, 254, 0.3)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.range, 0, Math.PI * 2);
            ctx.stroke();
            
            // Hedef çizgisi
            if (this.target) {
                ctx.strokeStyle = 'rgba(162, 155, 254, 0.5)';
                ctx.setLineDash([3, 3]);
                ctx.beginPath();
                ctx.moveTo(this.x, this.y);
                ctx.lineTo(this.target.x, this.target.y);
                ctx.stroke();
                ctx.setLineDash([]);
            }
        }
    }
}

