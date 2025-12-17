// Wall - İnşa edilebilir duvar
import { CONFIG } from '../config.js';

export class Wall {
    constructor(x, y, slotIndex, lane) {
        this.x = x;
        this.y = y;
        this.slotIndex = slotIndex;
        this.lane = lane;
        this.width = CONFIG.WALL.width;
        this.height = CONFIG.WALL.height;
        this.maxHp = CONFIG.WALL.maxHp;
        this.hp = this.maxHp;
        this.color = CONFIG.WALL.color;
        this.active = true;
    }
    
    takeDamage(amount) {
        this.hp -= amount;
        if (this.hp <= 0) {
            this.hp = 0;
            this.active = false;
            return true; // Yıkıldı
        }
        return false;
    }
    
    getHpPercent() {
        return this.hp / this.maxHp;
    }
    
    draw(ctx, debug = false) {
        if (!this.active) return;
        
        const x = this.x - this.width / 2;
        const y = this.y - this.height / 2;
        
        // Gölge
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fillRect(x + 3, y + 3, this.width, this.height);
        
        // Ana yapı
        const hpPercent = this.getHpPercent();
        let mainColor = this.color;
        if (hpPercent < 0.3) {
            mainColor = '#e17055';
        } else if (hpPercent < 0.6) {
            mainColor = '#b2bec3';
        }
        
        ctx.fillStyle = mainColor;
        ctx.fillRect(x, y, this.width, this.height);
        
        // Tuğla deseni
        ctx.strokeStyle = '#2d3436';
        ctx.lineWidth = 1;
        
        const brickHeight = this.height / 4;
        for (let i = 0; i <= 4; i++) {
            ctx.beginPath();
            ctx.moveTo(x, y + i * brickHeight);
            ctx.lineTo(x + this.width, y + i * brickHeight);
            ctx.stroke();
        }
        
        // Dikey çizgiler (tuğla offset)
        for (let row = 0; row < 4; row++) {
            const offset = row % 2 === 0 ? 0 : this.width / 2;
            ctx.beginPath();
            ctx.moveTo(x + this.width / 2 + offset - this.width / 2, y + row * brickHeight);
            ctx.lineTo(x + this.width / 2 + offset - this.width / 2, y + (row + 1) * brickHeight);
            ctx.stroke();
            
            if (offset === 0) {
                ctx.beginPath();
                ctx.moveTo(x + this.width, y + row * brickHeight);
                ctx.lineTo(x + this.width, y + (row + 1) * brickHeight);
                ctx.stroke();
            }
        }
        
        // Kenar
        ctx.strokeStyle = '#2d3436';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, this.width, this.height);
        
        // HP bar
        const hpBarWidth = this.width;
        const hpBarHeight = 5;
        const hpBarY = y - 10;
        
        ctx.fillStyle = '#2d3436';
        ctx.fillRect(x, hpBarY, hpBarWidth, hpBarHeight);
        
        const hpColor = hpPercent > 0.5 ? '#00b894' : hpPercent > 0.25 ? '#fdcb6e' : '#e17055';
        ctx.fillStyle = hpColor;
        ctx.fillRect(x, hpBarY, hpBarWidth * hpPercent, hpBarHeight);
        
        if (debug) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
            ctx.font = '9px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(`HP:${this.hp.toFixed(0)}`, this.x, y - 15);
        }
    }
}

