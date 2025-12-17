// ParticleSystem - Görsel efektler için parçacık sistemi
import { randomRange } from '../utils/math.js';

class Particle {
    constructor() {
        this.reset();
    }
    
    reset() {
        this.x = 0;
        this.y = 0;
        this.vx = 0;
        this.vy = 0;
        this.life = 0;
        this.maxLife = 0;
        this.size = 0;
        this.startSize = 0;
        this.endSize = 0;
        this.color = '#fff';
        this.startColor = null;
        this.endColor = null;
        this.gravity = 0;
        this.friction = 1;
        this.rotation = 0;
        this.rotationSpeed = 0;
        this.active = false;
        this.shape = 'circle'; // circle, square, star, spark
        this.alpha = 1;
        this.fadeOut = true;
    }
    
    init(config) {
        this.x = config.x || 0;
        this.y = config.y || 0;
        this.vx = config.vx || 0;
        this.vy = config.vy || 0;
        this.maxLife = config.life || 1;
        this.life = this.maxLife;
        this.startSize = config.startSize || config.size || 5;
        this.endSize = config.endSize || 0;
        this.size = this.startSize;
        this.color = config.color || '#fff';
        this.startColor = config.startColor || null;
        this.endColor = config.endColor || null;
        this.gravity = config.gravity || 0;
        this.friction = config.friction || 1;
        this.rotation = config.rotation || 0;
        this.rotationSpeed = config.rotationSpeed || 0;
        this.shape = config.shape || 'circle';
        this.alpha = 1;
        this.fadeOut = config.fadeOut !== false;
        this.active = true;
        
        return this;
    }
    
    update(dt) {
        if (!this.active) return;
        
        this.life -= dt;
        if (this.life <= 0) {
            this.active = false;
            return;
        }
        
        // Hareket
        this.vx *= this.friction;
        this.vy *= this.friction;
        this.vy += this.gravity * dt;
        
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        
        // Rotasyon
        this.rotation += this.rotationSpeed * dt;
        
        // Yaşam oranı (0-1)
        const lifeRatio = this.life / this.maxLife;
        
        // Boyut interpolasyonu
        this.size = this.endSize + (this.startSize - this.endSize) * lifeRatio;
        
        // Alpha fade
        if (this.fadeOut) {
            this.alpha = lifeRatio;
        }
        
        // Renk interpolasyonu
        if (this.startColor && this.endColor) {
            this.color = this.lerpColor(this.startColor, this.endColor, 1 - lifeRatio);
        }
    }
    
    lerpColor(start, end, t) {
        const startRGB = this.hexToRgb(start);
        const endRGB = this.hexToRgb(end);
        
        const r = Math.round(startRGB.r + (endRGB.r - startRGB.r) * t);
        const g = Math.round(startRGB.g + (endRGB.g - startRGB.g) * t);
        const b = Math.round(startRGB.b + (endRGB.b - startRGB.b) * t);
        
        return `rgb(${r},${g},${b})`;
    }
    
    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : { r: 255, g: 255, b: 255 };
    }
    
    draw(ctx) {
        if (!this.active || this.size <= 0) return;
        
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        
        ctx.fillStyle = this.color;
        
        switch (this.shape) {
            case 'circle':
                ctx.beginPath();
                ctx.arc(0, 0, this.size, 0, Math.PI * 2);
                ctx.fill();
                break;
                
            case 'square':
                ctx.fillRect(-this.size, -this.size, this.size * 2, this.size * 2);
                break;
                
            case 'star':
                this.drawStar(ctx, 0, 0, 5, this.size, this.size * 0.5);
                break;
                
            case 'spark':
                ctx.beginPath();
                ctx.moveTo(0, -this.size);
                ctx.lineTo(this.size * 0.3, 0);
                ctx.lineTo(0, this.size);
                ctx.lineTo(-this.size * 0.3, 0);
                ctx.closePath();
                ctx.fill();
                break;
                
            case 'ring':
                ctx.strokeStyle = this.color;
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(0, 0, this.size, 0, Math.PI * 2);
                ctx.stroke();
                break;
        }
        
        ctx.restore();
    }
    
    drawStar(ctx, cx, cy, spikes, outerRadius, innerRadius) {
        let rot = Math.PI / 2 * 3;
        let x = cx;
        let y = cy;
        const step = Math.PI / spikes;
        
        ctx.beginPath();
        ctx.moveTo(cx, cy - outerRadius);
        
        for (let i = 0; i < spikes; i++) {
            x = cx + Math.cos(rot) * outerRadius;
            y = cy + Math.sin(rot) * outerRadius;
            ctx.lineTo(x, y);
            rot += step;
            
            x = cx + Math.cos(rot) * innerRadius;
            y = cy + Math.sin(rot) * innerRadius;
            ctx.lineTo(x, y);
            rot += step;
        }
        
        ctx.lineTo(cx, cy - outerRadius);
        ctx.closePath();
        ctx.fill();
    }
}

export class ParticleSystem {
    constructor(maxParticles = 500) {
        this.particles = [];
        this.pool = [];
        
        // Havuz oluştur
        for (let i = 0; i < maxParticles; i++) {
            this.pool.push(new Particle());
        }
    }
    
    emit(config) {
        if (this.pool.length === 0) return null;
        
        const particle = this.pool.pop();
        particle.init(config);
        this.particles.push(particle);
        return particle;
    }
    
    // Çoklu parçacık yayma
    burst(x, y, count, configFn) {
        for (let i = 0; i < count; i++) {
            const config = configFn(i, count);
            config.x = x;
            config.y = y;
            this.emit(config);
        }
    }
    
    // Düşman ölüm efekti
    enemyDeath(x, y, color = '#e17055') {
        // Ana patlama parçacıkları
        this.burst(x, y, 12, (i, total) => {
            const angle = (i / total) * Math.PI * 2 + randomRange(-0.2, 0.2);
            const speed = randomRange(80, 200);
            return {
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: randomRange(0.3, 0.6),
                startSize: randomRange(4, 8),
                endSize: 0,
                startColor: color,
                endColor: '#2d3436',
                gravity: 150,
                friction: 0.95,
                shape: 'circle'
            };
        });
        
        // Kıvılcımlar
        this.burst(x, y, 6, () => {
            const angle = randomRange(0, Math.PI * 2);
            const speed = randomRange(100, 250);
            return {
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: randomRange(0.2, 0.4),
                startSize: randomRange(2, 4),
                endSize: 0,
                color: '#ffeaa7',
                gravity: 100,
                friction: 0.9,
                shape: 'spark',
                rotationSpeed: randomRange(-10, 10)
            };
        });
    }
    
    // Ok çarpma efekti
    arrowHit(x, y) {
        this.burst(x, y, 8, (i, total) => {
            const angle = (i / total) * Math.PI * 2;
            const speed = randomRange(60, 120);
            return {
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: randomRange(0.15, 0.3),
                startSize: randomRange(2, 4),
                endSize: 0,
                color: '#ffeaa7',
                friction: 0.9,
                shape: 'spark'
            };
        });
    }
    
    // Coin toplama efekti
    coinCollect(x, y) {
        // Altın parıltılar
        this.burst(x, y, 10, () => {
            const angle = randomRange(0, Math.PI * 2);
            const speed = randomRange(40, 100);
            return {
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 50,
                life: randomRange(0.3, 0.5),
                startSize: randomRange(3, 6),
                endSize: 0,
                startColor: '#ffd700',
                endColor: '#fff5cc',
                gravity: 80,
                friction: 0.95,
                shape: 'star',
                rotationSpeed: randomRange(-5, 5)
            };
        });
        
        // Halka efekti
        this.emit({
            x, y,
            vx: 0, vy: 0,
            life: 0.3,
            startSize: 5,
            endSize: 30,
            color: '#ffd700',
            shape: 'ring',
            fadeOut: true
        });
    }
    
    // Base hasar efekti
    baseDamage(x, y) {
        this.burst(x, y, 15, () => {
            const angle = randomRange(-Math.PI, 0); // Yukarı doğru
            const speed = randomRange(50, 150);
            return {
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: randomRange(0.4, 0.8),
                startSize: randomRange(3, 6),
                endSize: 0,
                startColor: '#ff6b6b',
                endColor: '#c0392b',
                gravity: 200,
                friction: 0.98,
                shape: 'square',
                rotationSpeed: randomRange(-8, 8)
            };
        });
    }
    
    // Hero ateş efekti
    heroShoot(x, y, angle) {
        // Namlu parlaması
        this.burst(x, y, 5, () => {
            const spreadAngle = angle + randomRange(-0.3, 0.3);
            const speed = randomRange(30, 80);
            return {
                vx: Math.cos(spreadAngle) * speed,
                vy: Math.sin(spreadAngle) * speed,
                life: randomRange(0.1, 0.2),
                startSize: randomRange(3, 5),
                endSize: 0,
                color: '#00cec9',
                friction: 0.85,
                shape: 'circle'
            };
        });
    }
    
    // Tower ateş efekti
    towerShoot(x, y, angle) {
        this.burst(x, y, 4, () => {
            const spreadAngle = angle + randomRange(-0.2, 0.2);
            const speed = randomRange(20, 60);
            return {
                vx: Math.cos(spreadAngle) * speed,
                vy: Math.sin(spreadAngle) * speed,
                life: randomRange(0.1, 0.15),
                startSize: randomRange(2, 4),
                endSize: 0,
                color: '#a29bfe',
                friction: 0.85,
                shape: 'circle'
            };
        });
    }
    
    // Duvar yıkılma efekti
    wallDestroy(x, y) {
        // Moloz parçaları
        this.burst(x, y, 20, () => {
            const angle = randomRange(0, Math.PI * 2);
            const speed = randomRange(80, 180);
            return {
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 50,
                life: randomRange(0.5, 1.0),
                startSize: randomRange(4, 10),
                endSize: randomRange(2, 5),
                startColor: '#636e72',
                endColor: '#2d3436',
                gravity: 400,
                friction: 0.98,
                shape: 'square',
                rotationSpeed: randomRange(-15, 15)
            };
        });
        
        // Toz bulutu
        this.burst(x, y, 8, () => {
            const angle = randomRange(0, Math.PI * 2);
            const speed = randomRange(20, 50);
            return {
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 30,
                life: randomRange(0.6, 1.0),
                startSize: randomRange(15, 25),
                endSize: randomRange(30, 50),
                color: 'rgba(99, 110, 114, 0.3)',
                gravity: -20,
                friction: 0.95,
                shape: 'circle'
            };
        });
    }
    
    // Build efekti
    buildComplete(x, y, type) {
        const color = type === 'tower' ? '#a29bfe' : '#636e72';
        
        // Yapı tamamlandı parıltısı
        this.burst(x, y, 12, (i, total) => {
            const angle = (i / total) * Math.PI * 2;
            const speed = randomRange(60, 100);
            return {
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: randomRange(0.3, 0.5),
                startSize: randomRange(4, 7),
                endSize: 0,
                color: color,
                friction: 0.92,
                shape: 'star',
                rotationSpeed: randomRange(-3, 3)
            };
        });
        
        // Halka
        this.emit({
            x, y,
            vx: 0, vy: 0,
            life: 0.4,
            startSize: 10,
            endSize: 50,
            color: color,
            shape: 'ring',
            fadeOut: true
        });
    }
    
    // Upgrade efekti
    upgrade(x, y) {
        this.burst(x, y, 15, (i, total) => {
            const angle = (i / total) * Math.PI * 2;
            const speed = randomRange(80, 150);
            return {
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: randomRange(0.4, 0.7),
                startSize: randomRange(4, 8),
                endSize: 0,
                startColor: '#00cec9',
                endColor: '#81ecec',
                friction: 0.93,
                shape: 'star',
                rotationSpeed: randomRange(-5, 5)
            };
        });
    }
    
    update(dt) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];
            particle.update(dt);
            
            if (!particle.active) {
                particle.reset();
                this.pool.push(particle);
                this.particles.splice(i, 1);
            }
        }
    }
    
    draw(ctx) {
        for (const particle of this.particles) {
            particle.draw(ctx);
        }
    }
    
    clear() {
        while (this.particles.length > 0) {
            const particle = this.particles.pop();
            particle.reset();
            this.pool.push(particle);
        }
    }
    
    get activeCount() {
        return this.particles.length;
    }
}

