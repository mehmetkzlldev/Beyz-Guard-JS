// Loop - Oyun döngüsü yönetimi
import { CONFIG } from '../config.js';

export class GameLoop {
    constructor(updateCallback, renderCallback) {
        this.updateCallback = updateCallback;
        this.renderCallback = renderCallback;
        
        this.lastTime = 0;
        this.running = false;
        this.paused = false;
        this.speedMultiplier = 1;
        
        this.frameId = null;
        this.boundLoop = this.loop.bind(this);
    }
    
    start() {
        if (this.running) return;
        
        this.running = true;
        this.lastTime = performance.now();
        this.frameId = requestAnimationFrame(this.boundLoop);
    }
    
    stop() {
        this.running = false;
        if (this.frameId) {
            cancelAnimationFrame(this.frameId);
            this.frameId = null;
        }
    }
    
    pause() {
        this.paused = true;
    }
    
    resume() {
        this.paused = false;
        this.lastTime = performance.now();
    }
    
    togglePause() {
        if (this.paused) {
            this.resume();
        } else {
            this.pause();
        }
        return this.paused;
    }
    
    setSpeed(multiplier) {
        this.speedMultiplier = multiplier;
    }
    
    toggleSpeed() {
        this.speedMultiplier = this.speedMultiplier === 1 ? 2 : 1;
        return this.speedMultiplier;
    }
    
    loop(currentTime) {
        if (!this.running) return;
        
        // Delta time hesapla (saniye cinsinden)
        let dt = (currentTime - this.lastTime) / 1000;
        this.lastTime = currentTime;
        
        // DT clamp (çok büyük frame atlamalarını önle)
        dt = Math.min(dt, CONFIG.DT_MAX);
        
        // Hız çarpanı uygula
        const scaledDt = dt * this.speedMultiplier;
        
        // Update (paused değilse)
        if (!this.paused) {
            this.updateCallback(scaledDt);
        }
        
        // Render (her zaman)
        this.renderCallback();
        
        // Sonraki frame
        this.frameId = requestAnimationFrame(this.boundLoop);
    }
    
    isPaused() {
        return this.paused;
    }
    
    getSpeed() {
        return this.speedMultiplier;
    }
}

