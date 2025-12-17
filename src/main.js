// VakitLik - Ana giriş noktası
import { Game } from './game/Game.js';

// DOM hazır olduğunda oyunu başlat
document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('gameCanvas');
    
    if (!canvas) {
        console.error('Canvas element bulunamadı!');
        return;
    }
    
    // Oyunu oluştur ve başlat
    const game = new Game(canvas);
    game.start();
    
    console.log('🎮 VakitLik - Casual Base Defense başlatıldı!');
    console.log('Kontroller:');
    console.log('  [WASD / Ok Tuşları] - Hero hareket');
    console.log('  [1] - Kule seç');
    console.log('  [2] - Duvar seç');
    console.log('  [ESC] - Seçim iptal');
    console.log('  [SPACE] - Duraklat/Devam');
    console.log('  [F] - Hız değiştir (1x/2x)');
});

