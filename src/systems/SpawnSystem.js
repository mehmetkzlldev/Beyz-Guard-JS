// SpawnSystem - Sonsuz düşman spawn sistemi
import { CONFIG } from '../config.js';

export class SpawnSystem {
    constructor() {
        this.reset();
    }
    
    reset() {
        this.spawnTimer = 0;
        this.burstTimer = 0;
        this.totalTime = 0;
        this.difficulty = 1;
        this.lastDifficultyTime = 0;
    }
    
    update(dt, spawnEnemy) {
        this.totalTime += dt;
        this.spawnTimer += dt;
        this.burstTimer += dt;
        
        // Difficulty güncelle
        this.updateDifficulty();
        
        // Normal spawn
        const interval = this.getSpawnInterval();
        if (this.spawnTimer >= interval) {
            this.spawnTimer = 0;
            this.spawnSingleEnemy(spawnEnemy);
        }
        
        // Burst spawn (her 20 saniyede)
        if (this.burstTimer >= CONFIG.SPAWN.burstInterval) {
            this.burstTimer = 0;
            this.spawnBurst(spawnEnemy);
        }
    }
    
    updateDifficulty() {
        const newDifficulty = Math.floor(this.totalTime / CONFIG.DIFFICULTY_INTERVAL) + 1;
        if (newDifficulty > this.difficulty) {
            this.difficulty = newDifficulty;
            this.lastDifficultyTime = this.totalTime;
        }
    }
    
    getSpawnInterval() {
        // Zamanla azalan spawn interval
        const interval = CONFIG.SPAWN.baseInterval - (this.difficulty - 1) * CONFIG.SPAWN.intervalDecay;
        return Math.max(CONFIG.SPAWN.minInterval, interval);
    }
    
    getEnemyType() {
        const rand = Math.random();
        
        // Tank şansı (zamanla artan, max %12)
        let tankChance = CONFIG.SPAWN.baseTankChance + 
            (this.difficulty - 1) * CONFIG.SPAWN.tankChancePerDifficulty;
        tankChance = Math.min(tankChance, CONFIG.SPAWN.maxTankChance);
        
        // Runner şansı (biraz artan)
        let runnerChance = CONFIG.SPAWN.baseRunnerChance + 
            (this.difficulty - 1) * CONFIG.SPAWN.runnerIncreasePerDifficulty;
        runnerChance = Math.min(runnerChance, 0.30); // Max %30
        
        // Grunt şansı (kalan)
        // const gruntChance = 1 - tankChance - runnerChance;
        
        if (rand < tankChance) {
            return 'tank';
        } else if (rand < tankChance + runnerChance) {
            return 'runner';
        } else {
            return 'grunt';
        }
    }
    
    getLane() {
        // %50/%50 temel dağılım + küçük varyasyon
        const variation = (Math.random() - 0.5) * 0.1; // ±%5
        return Math.random() < (0.5 + variation) ? 'A' : 'B';
    }
    
    spawnSingleEnemy(spawnEnemy) {
        const type = this.getEnemyType();
        const lane = this.getLane();
        spawnEnemy(type, lane);
    }
    
    spawnBurst(spawnEnemy) {
        // Mini burst: aynı lane'e birkaç düşman
        const lane = this.getLane();
        
        for (let i = 0; i < CONFIG.SPAWN.burstCount; i++) {
            // Küçük gecikme simülasyonu için farklı tipler
            const type = i === 0 ? 'grunt' : this.getEnemyType();
            spawnEnemy(type, lane);
        }
    }
    
    getDifficulty() {
        return this.difficulty;
    }
    
    getTotalTime() {
        return this.totalTime;
    }
}

