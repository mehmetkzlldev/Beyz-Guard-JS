// Enemy - Düşman sınıfı (Grunt, Runner, Tank)
import { CONFIG } from '../config.js';
import { distance } from '../utils/math.js';

export class Enemy {
    constructor() {
        this.reset();
    }
    
    init(type, lane, waypoints) {
        const cfg = CONFIG.ENEMY[type];
        
        this.type = type;
        this.lane = lane;
        this.waypoints = waypoints;
        this.waypointIndex = 0;
        
        this.maxHp = cfg.hp;
        this.hp = this.maxHp;
        this.speed = cfg.speed;
        this.radius = cfg.radius;
        this.gold = cfg.gold;
        this.dmgWall = cfg.dmgWall;
        this.dmgBase = cfg.dmgBase;
        this.color = cfg.color;
        
        // Başlangıç pozisyonu (spawn noktası)
        this.x = CONFIG.LANES[lane].spawnX;
        this.y = waypoints[0].y;
        
        this.state = 'MOVE'; // MOVE, ATTACK_WALL, ATTACK_BASE, DEAD
        this.targetWall = null;
        this.progress = 0; // Base'e yakınlık (0-1)
        this.active = true;
        
        return this;
    }
    
    reset() {
        this.type = null;
        this.lane = null;
        this.waypoints = null;
        this.waypointIndex = 0;
        this.x = 0;
        this.y = 0;
        this.hp = 0;
        this.maxHp = 0;
        this.speed = 0;
        this.radius = 0;
        this.gold = 0;
        this.state = 'DEAD';
        this.targetWall = null;
        this.progress = 0;
        this.active = false;
    }
    
    update(dt, base, walls, onReachBase) {
        if (this.state === 'DEAD') return;
        
        // Progress hesapla
        this.updateProgress();
        
        switch (this.state) {
            case 'MOVE':
                this.moveTowardsWaypoint(dt, walls, base);
                break;
            case 'ATTACK_WALL':
                this.attackWall(dt);
                break;
            case 'ATTACK_BASE':
                this.attackBase(dt, base, onReachBase);
                break;
        }
    }
    
    updateProgress() {
        if (!this.waypoints || this.waypoints.length === 0) return;
        
        const totalWaypoints = this.waypoints.length;
        const currentProgress = this.waypointIndex / totalWaypoints;
        
        // Mevcut waypoint'e mesafe
        if (this.waypointIndex < totalWaypoints) {
            const wp = this.waypoints[this.waypointIndex];
            const distToWp = distance(this.x, this.y, wp.x, wp.y);
            const prevWp = this.waypointIndex > 0 ? this.waypoints[this.waypointIndex - 1] : { x: CONFIG.LANES[this.lane].spawnX, y: this.waypoints[0].y };
            const segmentLength = distance(prevWp.x, prevWp.y, wp.x, wp.y);
            const segmentProgress = segmentLength > 0 ? 1 - (distToWp / segmentLength) : 1;
            
            this.progress = (this.waypointIndex + Math.max(0, Math.min(1, segmentProgress))) / totalWaypoints;
        } else {
            this.progress = 1;
        }
    }
    
    moveTowardsWaypoint(dt, walls, base) {
        if (this.waypointIndex >= this.waypoints.length) {
            this.state = 'ATTACK_BASE';
            return;
        }
        
        const target = this.waypoints[this.waypointIndex];
        const dx = target.x - this.x;
        const dy = target.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist < 5) {
            this.waypointIndex++;
            return;
        }
        
        // Duvar kontrolü - yolda duvar var mı?
        const wall = this.checkWallCollision(walls);
        if (wall) {
            this.targetWall = wall;
            this.state = 'ATTACK_WALL';
            return;
        }
        
        // Base'e ulaştı mı?
        if (this.checkBaseCollision(base)) {
            this.state = 'ATTACK_BASE';
            return;
        }
        
        // Hareket et
        const moveX = (dx / dist) * this.speed * dt;
        const moveY = (dy / dist) * this.speed * dt;
        this.x += moveX;
        this.y += moveY;
    }
    
    checkWallCollision(walls) {
        for (const wall of walls) {
            if (!wall.active) continue;
            
            // Düşmanın önünde mi?
            if (wall.x > this.x - this.radius && wall.x < this.x + 100) {
                // Y ekseni çakışması
                const wallTop = wall.y - wall.height / 2;
                const wallBottom = wall.y + wall.height / 2;
                if (this.y > wallTop - this.radius && this.y < wallBottom + this.radius) {
                    return wall;
                }
            }
        }
        return null;
    }
    
    checkBaseCollision(base) {
        const baseLeft = base.x - base.width / 2;
        const baseRight = base.x + base.width / 2;
        const baseTop = base.y - base.height / 2;
        const baseBottom = base.y + base.height / 2;
        
        return this.x - this.radius < baseRight &&
               this.x + this.radius > baseLeft &&
               this.y - this.radius < baseBottom &&
               this.y + this.radius > baseTop;
    }
    
    attackWall(dt) {
        if (!this.targetWall || !this.targetWall.active) {
            this.targetWall = null;
            this.state = 'MOVE';
            return;
        }
        
        this.targetWall.takeDamage(this.dmgWall * dt);
    }
    
    attackBase(dt, base, onReachBase) {
        if (onReachBase) {
            onReachBase(this.dmgBase * dt);
        }
    }
    
    takeDamage(amount) {
        this.hp -= amount;
        if (this.hp <= 0) {
            this.hp = 0;
            this.state = 'DEAD';
            this.active = false;
            return true; // Öldü
        }
        return false;
    }
    
    draw(ctx, debug = false) {
        if (this.state === 'DEAD') return;
        
        // Gölge
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.ellipse(this.x + 2, this.y + this.radius, this.radius * 0.8, this.radius * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Ana gövde
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        
        // Kenar
        ctx.strokeStyle = '#2d3436';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // Tip göstergesi
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 10px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        let symbol = '';
        switch (this.type) {
            case 'grunt': symbol = 'G'; break;
            case 'runner': symbol = 'R'; break;
            case 'tank': symbol = 'T'; break;
        }
        ctx.fillText(symbol, this.x, this.y);
        
        // HP bar
        const hpBarWidth = this.radius * 2;
        const hpBarHeight = 4;
        const hpBarY = this.y - this.radius - 8;
        
        ctx.fillStyle = '#2d3436';
        ctx.fillRect(this.x - hpBarWidth / 2, hpBarY, hpBarWidth, hpBarHeight);
        
        const hpPercent = this.hp / this.maxHp;
        ctx.fillStyle = hpPercent > 0.5 ? '#00b894' : hpPercent > 0.25 ? '#fdcb6e' : '#e17055';
        ctx.fillRect(this.x - hpBarWidth / 2, hpBarY, hpBarWidth * hpPercent, hpBarHeight);
        
        if (debug) {
            // State göster
            ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
            ctx.font = '8px monospace';
            ctx.fillText(this.state, this.x, this.y + this.radius + 12);
            ctx.fillText(`P:${(this.progress * 100).toFixed(0)}%`, this.x, this.y + this.radius + 22);
        }
    }
}

