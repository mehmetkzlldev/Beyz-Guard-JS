// Base - Oyuncunun koruması gereken yapı
import { CONFIG } from '../config.js';

export class Base {
    constructor() {
        this.x = CONFIG.BASE.x;
        this.y = CONFIG.BASE.y;
        this.width = CONFIG.BASE.width;
        this.height = CONFIG.BASE.height;
        this.maxHp = CONFIG.BASE.maxHp;
        this.hp = this.maxHp;
        this.color = CONFIG.BASE.color;
    }
    
    takeDamage(amount) {
        this.hp -= amount;
        if (this.hp < 0) this.hp = 0;
        return this.hp <= 0;
    }
    
    isLowHealth() {
        return this.hp / this.maxHp < CONFIG.BASE.warningThreshold;
    }
    
    getHpPercent() {
        return this.hp / this.maxHp;
    }
    
    reset() {
        this.hp = this.maxHp;
    }
    
    draw(ctx, debug = false) {
        const x = this.x - this.width / 2;
        const y = this.y - this.height / 2;
        
        // Gölge
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fillRect(x + 4, y + 4, this.width, this.height);
        
        // Ana yapı
        const gradient = ctx.createLinearGradient(x, y, x, y + this.height);
        gradient.addColorStop(0, this.color);
        gradient.addColorStop(1, '#2d3436');
        ctx.fillStyle = gradient;
        ctx.fillRect(x, y, this.width, this.height);
        
        // Kenar
        ctx.strokeStyle = this.isLowHealth() ? '#ff0000' : '#74b9ff';
        ctx.lineWidth = 3;
        ctx.strokeRect(x, y, this.width, this.height);
        
        // HP bar
        const hpBarWidth = this.width;
        const hpBarHeight = 8;
        const hpBarY = y - 15;
        
        // HP bar arka plan
        ctx.fillStyle = '#2d3436';
        ctx.fillRect(x, hpBarY, hpBarWidth, hpBarHeight);
        
        // HP bar dolgu
        const hpPercent = this.getHpPercent();
        const hpColor = hpPercent > 0.5 ? '#00b894' : hpPercent > 0.25 ? '#fdcb6e' : '#e17055';
        ctx.fillStyle = hpColor;
        ctx.fillRect(x, hpBarY, hpBarWidth * hpPercent, hpBarHeight);
        
        // HP bar kenar
        ctx.strokeStyle = '#636e72';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, hpBarY, hpBarWidth, hpBarHeight);
        
        // "BASE" yazısı
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('BASE', this.x, this.y + 5);
        
        // HP değeri
        ctx.font = '10px Arial';
        ctx.fillText(`${Math.ceil(this.hp)}/${this.maxHp}`, this.x, this.y + 20);
        
        if (debug) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
            ctx.font = '10px monospace';
            ctx.fillText(`HP: ${this.hp.toFixed(0)}`, this.x, y - 25);
        }
    }
}

