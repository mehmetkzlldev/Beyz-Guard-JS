// Hero - Otomatik ok atan kahraman
import { CONFIG } from '../config.js';
import { distance } from '../utils/math.js';

export class Hero {
    constructor() {
        this.x = CONFIG.HERO.x;
        this.y = CONFIG.HERO.y;
        this.radius = CONFIG.HERO.radius;
        this.baseDamage = CONFIG.HERO.damage;
        this.baseFireRate = CONFIG.HERO.fireRate;
        this.baseRange = CONFIG.HERO.range;
        this.speed = CONFIG.HERO.speed;
        this.coinPickupRadius = CONFIG.HERO.coinPickupRadius;
        
        // Current stats (upgradeable)
        this.damage = this.baseDamage;
        this.fireRate = this.baseFireRate;
        this.range = this.baseRange;
        
        // Upgrade levels
        this.upgradeLevels = {
            damage: 0,
            fireRate: 0,
            range: 0
        };
        
        this.color = CONFIG.HERO.color;
        this.fireTimer = 0;
        this.target = null;
        this.targetLockTime = 0;
        this.angle = 0;
        
        // Hareket
        this.moveDir = { x: 0, y: 0 };
    }
    
    getUpgradeCost(type) {
        const level = this.upgradeLevels[type];
        return Math.floor(CONFIG.HERO.upgradeBaseCost * Math.pow(CONFIG.HERO.upgradeCostMultiplier, level));
    }
    
    upgrade(type) {
        this.upgradeLevels[type]++;
        
        switch (type) {
            case 'damage':
                this.damage = this.baseDamage * Math.pow(CONFIG.HERO.upgradeDamage, this.upgradeLevels.damage);
                break;
            case 'fireRate':
                this.fireRate = this.baseFireRate * Math.pow(CONFIG.HERO.upgradeFireRate, this.upgradeLevels.fireRate);
                break;
            case 'range':
                this.range = this.baseRange * Math.pow(CONFIG.HERO.upgradeRange, this.upgradeLevels.range);
                break;
        }
    }
    
    setMoveDirection(x, y) {
        this.moveDir.x = x;
        this.moveDir.y = y;
    }
    
    update(dt, enemies, arrowPool, createArrow) {
        this.fireTimer += dt;
        this.targetLockTime += dt;
        
        // Hareket
        if (this.moveDir.x !== 0 || this.moveDir.y !== 0) {
            // Normalize diagonal movement
            let mx = this.moveDir.x;
            let my = this.moveDir.y;
            const len = Math.sqrt(mx * mx + my * my);
            if (len > 0) {
                mx /= len;
                my /= len;
            }
            
            this.x += mx * this.speed * dt;
            this.y += my * this.speed * dt;
            
            // Sınırları kontrol et (UI alanlarını hariç tut)
            const margin = this.radius + 5;
            this.x = Math.max(margin, Math.min(CONFIG.CANVAS_WIDTH - 200 - margin, this.x));
            this.y = Math.max(60 + margin, Math.min(CONFIG.CANVAS_HEIGHT - margin, this.y));
        }
        
        // Hedef kontrolü
        if (this.target) {
            const dist = distance(this.x, this.y, this.target.x, this.target.y);
            if (this.target.state === 'DEAD' || dist > this.range) {
                this.target = null;
            }
        }
        
        // Yeni hedef seç (minimum lock time geçtiyse)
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
            createArrow(this.x, this.y, this.target, this.damage, 'hero');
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
            
            // En yüksek progress (base'e en yakın)
            if (enemy.progress > bestProgress || 
                (enemy.progress === bestProgress && enemy.hp < bestHp)) {
                best = enemy;
                bestProgress = enemy.progress;
                bestHp = enemy.hp;
            }
        }
        
        return best;
    }
    
    reset() {
        this.x = CONFIG.HERO.x;
        this.y = CONFIG.HERO.y;
        this.damage = this.baseDamage;
        this.fireRate = this.baseFireRate;
        this.range = this.baseRange;
        this.upgradeLevels = { damage: 0, fireRate: 0, range: 0 };
        this.target = null;
        this.fireTimer = 0;
        this.moveDir = { x: 0, y: 0 };
    }
    
    draw(ctx, debug = false) {
        // Glow efekti
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 15;
        
        // Ana gövde
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.shadowBlur = 0;
        
        // İç daire
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius * 0.5, 0, Math.PI * 2);
        ctx.fill();
        
        // Nişan çizgisi
        if (this.target) {
            ctx.strokeStyle = 'rgba(0, 206, 201, 0.5)';
            ctx.lineWidth = 2;
            ctx.setLineDash([5, 5]);
            ctx.beginPath();
            ctx.moveTo(this.x, this.y);
            ctx.lineTo(
                this.x + Math.cos(this.angle) * 40,
                this.y + Math.sin(this.angle) * 40
            );
            ctx.stroke();
            ctx.setLineDash([]);
        }
        
        // "HERO" yazısı
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 10px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('HERO', this.x, this.y + this.radius + 15);
        
        if (debug) {
            // Menzil çemberi
            ctx.strokeStyle = 'rgba(0, 206, 201, 0.3)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.range, 0, Math.PI * 2);
            ctx.stroke();
            
            // Debug bilgi
            ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            ctx.font = '9px monospace';
            ctx.fillText(`DMG:${this.damage.toFixed(0)} FR:${this.fireRate.toFixed(1)}`, this.x, this.y - this.radius - 10);
        }
    }
}

