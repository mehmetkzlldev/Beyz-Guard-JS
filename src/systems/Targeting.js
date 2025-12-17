// Targeting - Hedef seçim sistemi
import { distance } from '../utils/math.js';
import { CONFIG } from '../config.js';

export class TargetingSystem {
    constructor() {
        this.minLockTime = CONFIG.TARGETING.minLockTime;
    }
    
    // Base'e en yakın düşmanı bul (progress en yüksek)
    findBestTarget(shooter, enemies, range) {
        let best = null;
        let bestProgress = -1;
        let bestHp = Infinity;
        
        for (const enemy of enemies) {
            if (enemy.state === 'DEAD' || !enemy.active) continue;
            
            const dist = distance(shooter.x, shooter.y, enemy.x, enemy.y);
            if (dist > range) continue;
            
            // En yüksek progress = Base'e en yakın
            if (enemy.progress > bestProgress) {
                best = enemy;
                bestProgress = enemy.progress;
                bestHp = enemy.hp;
            } else if (enemy.progress === bestProgress && enemy.hp < bestHp) {
                // Eşit progress'te en düşük HP
                best = enemy;
                bestHp = enemy.hp;
            }
        }
        
        return best;
    }
    
    // Belirli bir lane'deki düşmanları önceliklendir
    findLaneTarget(shooter, enemies, range, preferredLane) {
        let best = null;
        let bestProgress = -1;
        let bestHp = Infinity;
        let foundInLane = false;
        
        for (const enemy of enemies) {
            if (enemy.state === 'DEAD' || !enemy.active) continue;
            
            const dist = distance(shooter.x, shooter.y, enemy.x, enemy.y);
            if (dist > range) continue;
            
            const isPreferredLane = enemy.lane === preferredLane;
            
            // Tercih edilen lane'de düşman bulduysa, diğer lane'i atla
            if (foundInLane && !isPreferredLane) continue;
            
            if (!foundInLane && isPreferredLane) {
                // İlk kez tercih edilen lane'de düşman bulundu
                foundInLane = true;
                best = enemy;
                bestProgress = enemy.progress;
                bestHp = enemy.hp;
            } else if ((isPreferredLane || !foundInLane) && 
                       (enemy.progress > bestProgress || 
                        (enemy.progress === bestProgress && enemy.hp < bestHp))) {
                best = enemy;
                bestProgress = enemy.progress;
                bestHp = enemy.hp;
            }
        }
        
        return best;
    }
    
    // Hedef hala geçerli mi kontrol et
    isTargetValid(shooter, target, range) {
        if (!target || target.state === 'DEAD' || !target.active) {
            return false;
        }
        
        const dist = distance(shooter.x, shooter.y, target.x, target.y);
        return dist <= range;
    }
    
    // En yakın düşmanı bul (mesafe bazlı)
    findClosestTarget(shooter, enemies, range) {
        let closest = null;
        let closestDist = Infinity;
        
        for (const enemy of enemies) {
            if (enemy.state === 'DEAD' || !enemy.active) continue;
            
            const dist = distance(shooter.x, shooter.y, enemy.x, enemy.y);
            if (dist > range) continue;
            
            if (dist < closestDist) {
                closest = enemy;
                closestDist = dist;
            }
        }
        
        return closest;
    }
    
    // En düşük HP'li düşmanı bul
    findWeakestTarget(shooter, enemies, range) {
        let weakest = null;
        let lowestHp = Infinity;
        
        for (const enemy of enemies) {
            if (enemy.state === 'DEAD' || !enemy.active) continue;
            
            const dist = distance(shooter.x, shooter.y, enemy.x, enemy.y);
            if (dist > range) continue;
            
            if (enemy.hp < lowestHp) {
                weakest = enemy;
                lowestHp = enemy.hp;
            }
        }
        
        return weakest;
    }
}

