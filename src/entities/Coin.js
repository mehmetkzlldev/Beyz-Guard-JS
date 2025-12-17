// Coin - Düşman ölünce düşen altın
import { CONFIG } from '../config.js';
import { distance, normalize } from '../utils/math.js';

export class Coin {
    constructor() {
        this.reset();
    }
    
    init(x, y, value) {
        this.x = x;
        this.y = y;
        this.value = value;
        this.radius = CONFIG.COIN.radius;
        this.color = CONFIG.COIN.color;
        this.active = true;
        this.magnetSpeed = 0;
        this.lifetime = 0;
        this.bobOffset = Math.random() * Math.PI * 2;
        
        return this;
    }
    
    reset() {
        this.x = 0;
        this.y = 0;
        this.value = 0;
        this.active = false;
        this.magnetSpeed = 0;
        this.lifetime = 0;
    }
    
    update(dt, base, hero = null) {
        if (!this.active) return false;
        
        this.lifetime += dt;
        
        // Hero varsa ona doğru mıknatıslan (öncelikli)
        if (hero) {
            const heroDistance = distance(this.x, this.y, hero.x, hero.y);
            
            if (heroDistance < hero.coinPickupRadius) {
                // Mesafeye göre hız artışı
                const pullStrength = 1 - (heroDistance / hero.coinPickupRadius);
                this.magnetSpeed += CONFIG.COIN.magnetAccel * pullStrength * dt * 1.5; // Hero için daha hızlı
                this.magnetSpeed = Math.min(this.magnetSpeed, CONFIG.COIN.magnetSpeed * 2.5);
                
                // Hero'ya doğru hareket
                const dir = normalize(hero.x - this.x, hero.y - this.y);
                this.x += dir.x * this.magnetSpeed * dt;
                this.y += dir.y * this.magnetSpeed * dt;
                
                // Toplama kontrolü
                if (heroDistance < hero.radius + this.radius + 5) {
                    this.active = false;
                    return true; // Toplandı
                }
                
                return false;
            }
        }
        
        // Hero menzilinde değilse, base'e doğru (eski davranış)
        const baseDist = distance(this.x, this.y, base.x, base.y);
        
        if (baseDist < CONFIG.COIN.pickupRadius) {
            const pullStrength = 1 - (baseDist / CONFIG.COIN.pickupRadius);
            this.magnetSpeed += CONFIG.COIN.magnetAccel * pullStrength * dt;
            this.magnetSpeed = Math.min(this.magnetSpeed, CONFIG.COIN.magnetSpeed * 2);
            
            const dir = normalize(base.x - this.x, base.y - this.y);
            this.x += dir.x * this.magnetSpeed * dt;
            this.y += dir.y * this.magnetSpeed * dt;
            
            if (baseDist < 30) {
                this.active = false;
                return true;
            }
        }
        
        return false;
    }
    
    draw(ctx) {
        if (!this.active) return;
        
        // Zıplama efekti
        const bobY = Math.sin(this.lifetime * 5 + this.bobOffset) * 3;
        const drawY = this.y + bobY;
        
        // Glow
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 8;
        
        // Ana daire
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, drawY, this.radius, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.shadowBlur = 0;
        
        // İç daire (parlama)
        ctx.fillStyle = '#fff5cc';
        ctx.beginPath();
        ctx.arc(this.x - 2, drawY - 2, this.radius * 0.4, 0, Math.PI * 2);
        ctx.fill();
        
        // $ işareti
        ctx.fillStyle = '#b8860b';
        ctx.font = 'bold 10px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('$', this.x, drawY);
    }
}

