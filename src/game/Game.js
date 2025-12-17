// Game - Ana oyun sınıfı
import { CONFIG } from '../config.js';
import { GameLoop } from './Loop.js';
import { InputManager } from './Input.js';
import { UIManager } from './UI.js';
import { GameMap } from '../world/Map.js';
import { SpawnSystem } from '../systems/SpawnSystem.js';
import { Base } from '../entities/Base.js';
import { Hero } from '../entities/Hero.js';
import { Enemy } from '../entities/Enemy.js';
import { Arrow } from '../entities/Arrow.js';
import { Tower } from '../entities/Tower.js';
import { Wall } from '../entities/Wall.js';
import { Coin } from '../entities/Coin.js';
import { ObjectPool } from '../utils/pool.js';
import { ParticleSystem } from '../systems/ParticleSystem.js';

export class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        
        // DPR desteği
        this.setupCanvas();
        
        // Sistemler
        this.loop = new GameLoop(this.update.bind(this), this.render.bind(this));
        this.input = new InputManager(canvas);
        this.ui = new UIManager();
        this.map = new GameMap();
        this.spawnSystem = new SpawnSystem();
        
        // Entity'ler
        this.base = new Base();
        this.hero = new Hero();
        this.enemies = [];
        this.towers = [];
        this.walls = [];
        
        // Object pools
        this.arrowPool = new ObjectPool(() => new Arrow(), 100);
        this.coinPool = new ObjectPool(() => new Coin(), 50);
        this.enemyPool = new ObjectPool(() => new Enemy(), 100);
        
        // Parçacık sistemi
        this.particles = new ParticleSystem(500);
        
        // Oyun durumu
        this.gold = 50; // Başlangıç gold
        this.kills = 0;
        this.totalGoldEarned = 0;
        this.debug = false;
        this.gameOver = false;
        
        // Input callbacks
        this.setupInputCallbacks();
        
        // İlk UI güncellemesi
        this.updateUI();
    }
    
    setupCanvas() {
        const dpr = window.devicePixelRatio || 1;
        
        this.canvas.width = CONFIG.CANVAS_WIDTH * dpr;
        this.canvas.height = CONFIG.CANVAS_HEIGHT * dpr;
        
        this.canvas.style.width = `${CONFIG.CANVAS_WIDTH}px`;
        this.canvas.style.height = `${CONFIG.CANVAS_HEIGHT}px`;
        
        this.ctx.scale(dpr, dpr);
    }
    
    setupInputCallbacks() {
        this.input.onSlotClick = (x, y, buildType) => {
            this.handleSlotClick(x, y, buildType);
        };
        
        this.input.onBuildSelect = (type) => {
            this.ui.updateSelectedBuild(type);
        };
        
        this.input.onPauseToggle = () => {
            const paused = this.loop.togglePause();
            this.ui.showPause(paused);
        };
        
        this.input.onSpeedToggle = () => {
            const speed = this.loop.toggleSpeed();
            this.ui.updateSpeed(speed);
        };
        
        this.input.onDebugToggle = (enabled) => {
            this.debug = enabled;
        };
        
        this.input.onUpgradeClick = (type) => {
            this.handleUpgrade(type);
        };
        
        this.input.onMouseMove = (x, y) => {
            this.map.updateHover(x, y);
            this.updateTooltip(x, y);
        };
        
        this.input.onMoveChange = (x, y) => {
            this.hero.setMoveDirection(x, y);
        };
        
        this.input.onRestart = () => {
            this.restart();
        };
    }
    
    handleSlotClick(x, y, buildType) {
        if (this.gameOver || !buildType) return;
        
        const slotInfo = this.map.getSlotAt(x, y);
        if (!slotInfo) return;
        
        const { slot, lane, index } = slotInfo;
        
        // Slot dolu mu?
        if (slot.type) {
            // Dolu slot - bilgi göster (opsiyonel: sat/upgrade)
            return;
        }
        
        // İnşa et
        if (buildType === 'tower') {
            if (this.gold >= CONFIG.TOWER.cost) {
                this.gold -= CONFIG.TOWER.cost;
                const tower = new Tower(slot.x, slot.y, index, lane);
                this.towers.push(tower);
                this.map.setSlotBuilding(lane, index, 'tower', tower);
                this.particles.buildComplete(slot.x, slot.y, 'tower');
            }
        } else if (buildType === 'wall') {
            if (this.gold >= CONFIG.WALL.cost) {
                this.gold -= CONFIG.WALL.cost;
                const wall = new Wall(slot.x, slot.y, index, lane);
                this.walls.push(wall);
                this.map.setSlotBuilding(lane, index, 'wall', wall);
                this.particles.buildComplete(slot.x, slot.y, 'wall');
            }
        }
        
        this.updateUI();
    }
    
    handleUpgrade(type) {
        if (this.gameOver) return;
        
        const cost = this.hero.getUpgradeCost(type);
        if (this.gold >= cost) {
            this.gold -= cost;
            this.hero.upgrade(type);
            this.particles.upgrade(this.hero.x, this.hero.y);
            this.updateUI();
        }
    }
    
    updateTooltip(x, y) {
        const slotInfo = this.map.getSlotAt(x, y);
        
        if (slotInfo && this.input.getSelectedBuild()) {
            const buildType = this.input.getSelectedBuild();
            const cost = buildType === 'tower' ? CONFIG.TOWER.cost : CONFIG.WALL.cost;
            const name = buildType === 'tower' ? 'Kule' : 'Duvar';
            const canAfford = this.gold >= cost;
            
            if (slotInfo.slot.type) {
                // Dolu slot
                const building = slotInfo.slot.building;
                if (building && building.hp !== undefined) {
                    this.ui.showTooltip(x, y, `${name} - HP: ${Math.ceil(building.hp)}`);
                } else {
                    this.ui.showTooltip(x, y, `Slot dolu`);
                }
            } else {
                this.ui.showTooltip(x, y, `${name} inşa et: ${cost} gold ${canAfford ? '✓' : '✗'}`);
            }
        } else {
            this.ui.hideTooltip();
        }
    }
    
    spawnEnemy(type, lane) {
        const enemy = this.enemyPool.acquire();
        enemy.init(type, lane, this.map.getWaypoints(lane));
        this.enemies.push(enemy);
    }
    
    createArrow(x, y, target, damage, source) {
        const arrow = this.arrowPool.acquire();
        arrow.init(x, y, target, damage, source);
        
        // Ateş efekti
        const angle = Math.atan2(target.y - y, target.x - x);
        if (source === 'hero') {
            this.particles.heroShoot(x, y, angle);
        } else {
            this.particles.towerShoot(x, y, angle);
        }
    }
    
    spawnCoin(x, y, value) {
        const coin = this.coinPool.acquire();
        coin.init(x, y, value);
    }
    
    update(dt) {
        if (this.gameOver) return;
        
        // Spawn sistemi
        this.spawnSystem.update(dt, (type, lane) => {
            this.spawnEnemy(type, lane);
        });
        
        // Hero güncelle
        this.hero.update(dt, this.enemies, this.arrowPool, 
            (x, y, target, damage, source) => this.createArrow(x, y, target, damage, source));
        
        // Towers güncelle
        for (const tower of this.towers) {
            tower.update(dt, this.enemies, 
                (x, y, target, damage, source) => this.createArrow(x, y, target, damage, source));
        }
        
        // Enemies güncelle
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const enemy = this.enemies[i];
            
            if (enemy.state === 'DEAD') {
                // Ölüm efekti
                this.particles.enemyDeath(enemy.x, enemy.y, enemy.color);
                
                // Coin spawn
                this.spawnCoin(enemy.x, enemy.y, enemy.gold);
                this.kills++;
                
                // Pool'a geri ver
                this.enemyPool.release(enemy);
                this.enemies.splice(i, 1);
                continue;
            }
            
            enemy.update(dt, this.base, this.walls, (damage) => {
                const isDead = this.base.takeDamage(damage);
                // Base hasar efekti (her seferinde değil, arada bir)
                if (Math.random() < 0.1) {
                    this.particles.baseDamage(this.base.x, this.base.y - 30);
                }
                if (isDead) {
                    this.endGame();
                }
            });
        }
        
        // Arrows güncelle
        this.arrowPool.forEach((arrow, index) => {
            const prevX = arrow.x;
            const prevY = arrow.y;
            const hit = arrow.update(dt, this.enemies);
            
            // Ok bir düşmana çarptıysa efekt
            if (hit !== null || (!arrow.active && arrow.x > 0 && arrow.x < CONFIG.CANVAS_WIDTH)) {
                this.particles.arrowHit(prevX, prevY);
            }
            
            if (!arrow.active) {
                this.arrowPool.release(arrow);
            }
        });
        
        // Coins güncelle (hero'ya mıknatıslan)
        this.coinPool.forEach((coin) => {
            const coinX = coin.x;
            const coinY = coin.y;
            const collected = coin.update(dt, this.base, this.hero);
            
            if (collected) {
                this.gold += coin.value;
                this.totalGoldEarned += coin.value;
                // Coin toplama efekti
                this.particles.coinCollect(coinX, coinY);
                // Gold popup (ekran koordinatlarına dönüştür)
                const canvasRect = this.canvas.getBoundingClientRect();
                const screenX = (coinX / CONFIG.CANVAS_WIDTH) * canvasRect.width;
                const screenY = (coinY / CONFIG.CANVAS_HEIGHT) * canvasRect.height;
                this.ui.showGoldPopup(screenX, screenY, coin.value);
            }
            
            if (!coin.active) {
                this.coinPool.release(coin);
            }
        });
        
        // Walls kontrolü (yıkılan duvarları temizle)
        for (let i = this.walls.length - 1; i >= 0; i--) {
            const wall = this.walls[i];
            if (!wall.active) {
                // Duvar yıkılma efekti
                this.particles.wallDestroy(wall.x, wall.y);
                this.map.clearSlot(wall.lane, wall.slotIndex);
                this.walls.splice(i, 1);
            }
        }
        
        // Parçacıkları güncelle
        this.particles.update(dt);
        
        // UI güncelle
        this.updateUI();
    }
    
    render() {
        const ctx = this.ctx;
        
        // Temizle
        ctx.fillStyle = '#1a1a2e';
        ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
        
        // Arka plan grid
        this.drawBackground(ctx);
        
        // Map (lanes, slots)
        this.map.draw(ctx, this.debug, this.input.getSelectedBuild());
        
        // Walls
        for (const wall of this.walls) {
            wall.draw(ctx, this.debug);
        }
        
        // Towers
        for (const tower of this.towers) {
            tower.draw(ctx, this.debug);
        }
        
        // Base
        this.base.draw(ctx, this.debug);
        
        // Hero
        this.hero.draw(ctx, this.debug);
        
        // Enemies
        for (const enemy of this.enemies) {
            enemy.draw(ctx, this.debug);
        }
        
        // Arrows
        this.arrowPool.forEach((arrow) => {
            arrow.draw(ctx);
        });
        
        // Coins
        this.coinPool.forEach((coin) => {
            coin.draw(ctx);
        });
        
        // Parçacıklar (en üstte)
        this.particles.draw(ctx);
        
        // Debug overlay
        if (this.debug) {
            this.drawDebugOverlay(ctx);
        }
    }
    
    drawBackground(ctx) {
        // Subtle grid
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
        ctx.lineWidth = 1;
        
        const gridSize = 50;
        for (let x = 0; x < CONFIG.CANVAS_WIDTH; x += gridSize) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, CONFIG.CANVAS_HEIGHT);
            ctx.stroke();
        }
        for (let y = 0; y < CONFIG.CANVAS_HEIGHT; y += gridSize) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(CONFIG.CANVAS_WIDTH, y);
            ctx.stroke();
        }
    }
    
    drawDebugOverlay(ctx) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(10, 60, 200, 120);
        
        ctx.fillStyle = '#fff';
        ctx.font = '11px monospace';
        ctx.textAlign = 'left';
        
        const lines = [
            `Enemies: ${this.enemies.length}`,
            `Arrows: ${this.arrowPool.activeCount}`,
            `Coins: ${this.coinPool.activeCount}`,
            `Particles: ${this.particles.activeCount}`,
            `Towers: ${this.towers.length}`,
            `Walls: ${this.walls.length}`,
            `Time: ${this.spawnSystem.getTotalTime().toFixed(1)}s`
        ];
        
        lines.forEach((line, i) => {
            ctx.fillText(line, 20, 80 + i * 15);
        });
    }
    
    updateUI() {
        this.ui.updateGold(this.gold);
        this.ui.updateBaseHp(this.base.hp, this.base.maxHp);
        this.ui.updateKills(this.kills);
        this.ui.updateDifficulty(this.spawnSystem.getDifficulty());
        this.ui.updateUpgradeCosts(this.hero);
    }
    
    endGame() {
        this.gameOver = true;
        this.loop.pause();
        this.ui.showGameOver(
            this.spawnSystem.getTotalTime(),
            this.kills,
            this.totalGoldEarned
        );
    }
    
    restart() {
        // Reset state
        this.gameOver = false;
        this.gold = 50;
        this.kills = 0;
        this.totalGoldEarned = 0;
        
        // Reset entities
        this.base.reset();
        this.hero.reset();
        this.enemies = [];
        this.towers = [];
        this.walls = [];
        
        // Reset pools
        this.arrowPool.releaseAll();
        this.coinPool.releaseAll();
        this.enemyPool.releaseAll();
        this.particles.clear();
        
        // Reset systems
        this.map.reset();
        this.spawnSystem.reset();
        
        // Reset UI
        this.ui.reset();
        this.input.clearSelection();
        this.input.resetMovement();
        
        // Reset loop
        this.loop.setSpeed(1);
        this.ui.updateSpeed(1);
        this.loop.resume();
        
        // Update UI
        this.updateUI();
    }
    
    start() {
        this.loop.start();
    }
}

