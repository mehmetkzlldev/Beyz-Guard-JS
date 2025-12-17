// VakitLik - Tüm oyun ayarları
export const CONFIG = {
    // Canvas
    CANVAS_WIDTH: 1200,
    CANVAS_HEIGHT: 700,
    
    // Game
    DT_MAX: 0.033, // Max delta time (30 FPS minimum)
    DIFFICULTY_INTERVAL: 30, // Her 30 saniyede +1 difficulty
    
    // Base
    BASE: {
        x: 100,
        y: 350,
        width: 80,
        height: 120,
        maxHp: 160,
        color: '#4facfe',
        warningThreshold: 0.3 // %30 altında uyarı
    },
    
    // Hero
    HERO: {
        x: 180,
        y: 350,
        radius: 18,
        damage: 14,
        fireRate: 3.0, // shots per second
        range: 260,
        speed: 180, // hareket hızı px/s
        coinPickupRadius: 180, // altın toplama menzili
        color: '#00cec9',
        // Upgrade multipliers
        upgradeDamage: 1.10,
        upgradeFireRate: 1.08,
        upgradeRange: 1.06,
        upgradeBaseCost: 50,
        upgradeCostMultiplier: 1.35
    },
    
    // Tower
    TOWER: {
        radius: 22,
        damage: 10,
        fireRate: 2.0,
        range: 220,
        cost: 35,
        color: '#a29bfe'
    },
    
    // Wall
    WALL: {
        width: 40,
        height: 50,
        maxHp: 180,
        cost: 25,
        color: '#636e72'
    },
    
    // Arrow (Projectile)
    ARROW: {
        speed: 450,
        radius: 5,
        color: '#ffeaa7'
    },
    
    // Enemies
    ENEMY: {
        grunt: {
            type: 'grunt',
            hp: 22,
            speed: 45,
            radius: 14,
            gold: 4,
            dmgWall: 6,
            dmgBase: 4,
            color: '#e17055'
        },
        runner: {
            type: 'runner',
            hp: 14,
            speed: 85,
            radius: 11,
            gold: 3,
            dmgWall: 5,
            dmgBase: 3,
            color: '#fdcb6e'
        },
        tank: {
            type: 'tank',
            hp: 55,
            speed: 28,
            radius: 20,
            gold: 8,
            dmgWall: 8,
            dmgBase: 6,
            color: '#d63031'
        }
    },
    
    // Spawn System (Sonsuz)
    SPAWN: {
        baseInterval: 1.0, // Başlangıç spawn interval
        minInterval: 0.35, // Minimum spawn interval
        intervalDecay: 0.04, // Her difficulty için azalma
        burstInterval: 20, // Her 20 saniyede burst
        burstCount: 3, // Burst'ta kaç düşman
        // Başlangıç olasılıkları
        baseGruntChance: 0.85,
        baseRunnerChance: 0.15,
        baseTankChance: 0.0,
        // Tank artış
        tankChancePerDifficulty: 0.015,
        maxTankChance: 0.12,
        // Runner artış
        runnerIncreasePerDifficulty: 0.02
    },
    
    // Coin
    COIN: {
        radius: 10,
        pickupRadius: 220,
        magnetSpeed: 300,
        magnetAccel: 500,
        color: '#ffd700'
    },
    
    // Targeting
    TARGETING: {
        minLockTime: 0.15 // Minimum hedef kilidi süresi
    },
    
    // UI
    UI: {
        tipDuration: 20000 // 20 saniye sonra tip kaybolur
    },
    
    // Lanes
    LANES: {
        A: {
            name: 'Lane A',
            spawnX: 1200,
            waypoints: [
                { x: 1100, y: 200 },
                { x: 800, y: 200 },
                { x: 600, y: 280 },
                { x: 400, y: 280 },
                { x: 200, y: 320 },
                { x: 100, y: 350 } // Base
            ],
            slots: [
                { x: 700, y: 180, type: null },
                { x: 500, y: 260, type: null },
                { x: 300, y: 300, type: null }
            ]
        },
        B: {
            name: 'Lane B',
            spawnX: 1200,
            waypoints: [
                { x: 1100, y: 500 },
                { x: 900, y: 500 },
                { x: 700, y: 450 },
                { x: 500, y: 420 },
                { x: 350, y: 400 },
                { x: 200, y: 380 },
                { x: 100, y: 350 } // Base
            ],
            slots: [
                { x: 850, y: 520, type: null },
                { x: 650, y: 470, type: null },
                { x: 450, y: 440, type: null },
                { x: 280, y: 410, type: null }
            ]
        }
    }
};

