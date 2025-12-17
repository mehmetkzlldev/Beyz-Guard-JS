// UI - Kullanıcı arayüzü yönetimi
import { CONFIG } from '../config.js';

export class UIManager {
    constructor() {
        this.elements = {
            gold: document.getElementById('gold-value'),
            baseHp: document.getElementById('base-hp'),
            kills: document.getElementById('kills'),
            difficulty: document.getElementById('difficulty'),
            speedValue: document.getElementById('speed-value'),
            selectedType: document.getElementById('selected-type'),
            tipBox: document.getElementById('tip-box'),
            gameOver: document.getElementById('game-over'),
            pauseOverlay: document.getElementById('pause-overlay'),
            tooltip: document.getElementById('tooltip'),
            finalTime: document.getElementById('final-time'),
            finalKills: document.getElementById('final-kills'),
            finalGold: document.getElementById('final-gold'),
            upgradeDamageCost: document.getElementById('upgrade-damage-cost'),
            upgradeFireRateCost: document.getElementById('upgrade-fireRate-cost'),
            upgradeRangeCost: document.getElementById('upgrade-range-cost')
        };
        
        this.buildOptions = document.querySelectorAll('.build-option');
        this.goldPopups = [];
        this.tipTimeout = null;
        
        // Tip'i belirli süre sonra gizle
        this.startTipTimer();
    }
    
    startTipTimer() {
        this.tipTimeout = setTimeout(() => {
            this.elements.tipBox?.classList.add('hidden');
        }, CONFIG.UI.tipDuration);
    }
    
    updateGold(value) {
        if (this.elements.gold) {
            this.elements.gold.textContent = Math.floor(value);
        }
    }
    
    updateBaseHp(current, max) {
        if (this.elements.baseHp) {
            this.elements.baseHp.textContent = `${Math.ceil(current)}/${max}`;
            
            // Düşük HP uyarısı
            if (current / max < CONFIG.BASE.warningThreshold) {
                this.elements.baseHp.classList.add('warning');
            } else {
                this.elements.baseHp.classList.remove('warning');
            }
        }
    }
    
    updateKills(value) {
        if (this.elements.kills) {
            this.elements.kills.textContent = value;
        }
    }
    
    updateDifficulty(value) {
        if (this.elements.difficulty) {
            this.elements.difficulty.textContent = value;
        }
    }
    
    updateSpeed(multiplier) {
        if (this.elements.speedValue) {
            this.elements.speedValue.textContent = `${multiplier}x`;
        }
    }
    
    updateSelectedBuild(type) {
        // Build option highlighting
        this.buildOptions.forEach(el => {
            el.classList.toggle('selected', el.dataset.type === type);
        });
        
        // Selected type text
        if (this.elements.selectedType) {
            if (type === 'tower') {
                this.elements.selectedType.textContent = 'Kule';
            } else if (type === 'wall') {
                this.elements.selectedType.textContent = 'Duvar';
            } else {
                this.elements.selectedType.textContent = 'Yok';
            }
        }
    }
    
    updateUpgradeCosts(hero) {
        if (this.elements.upgradeDamageCost) {
            this.elements.upgradeDamageCost.textContent = `💰 ${hero.getUpgradeCost('damage')}`;
        }
        if (this.elements.upgradeFireRateCost) {
            this.elements.upgradeFireRateCost.textContent = `💰 ${hero.getUpgradeCost('fireRate')}`;
        }
        if (this.elements.upgradeRangeCost) {
            this.elements.upgradeRangeCost.textContent = `💰 ${hero.getUpgradeCost('range')}`;
        }
    }
    
    showPause(show) {
        if (this.elements.pauseOverlay) {
            this.elements.pauseOverlay.classList.toggle('hidden', !show);
        }
    }
    
    showGameOver(time, kills, totalGold) {
        if (this.elements.gameOver) {
            this.elements.gameOver.classList.remove('hidden');
        }
        if (this.elements.finalTime) {
            this.elements.finalTime.textContent = Math.floor(time);
        }
        if (this.elements.finalKills) {
            this.elements.finalKills.textContent = kills;
        }
        if (this.elements.finalGold) {
            this.elements.finalGold.textContent = totalGold;
        }
    }
    
    hideGameOver() {
        if (this.elements.gameOver) {
            this.elements.gameOver.classList.add('hidden');
        }
    }
    
    showTooltip(x, y, text) {
        if (this.elements.tooltip) {
            this.elements.tooltip.textContent = text;
            this.elements.tooltip.style.left = `${x + 15}px`;
            this.elements.tooltip.style.top = `${y + 15}px`;
            this.elements.tooltip.classList.remove('hidden');
        }
    }
    
    hideTooltip() {
        if (this.elements.tooltip) {
            this.elements.tooltip.classList.add('hidden');
        }
    }
    
    showGoldPopup(x, y, value) {
        const popup = document.createElement('div');
        popup.className = 'gold-popup';
        popup.textContent = `+${value}`;
        popup.style.left = `${x}px`;
        popup.style.top = `${y}px`;
        
        document.getElementById('game-container')?.appendChild(popup);
        
        // Animasyon bitince kaldır
        setTimeout(() => {
            popup.remove();
        }, 800);
    }
    
    reset() {
        this.hideGameOver();
        this.showPause(false);
        this.updateSelectedBuild(null);
        
        // Tip'i tekrar göster
        if (this.elements.tipBox) {
            this.elements.tipBox.classList.remove('hidden');
        }
        
        if (this.tipTimeout) {
            clearTimeout(this.tipTimeout);
        }
        this.startTipTimer();
    }
}

