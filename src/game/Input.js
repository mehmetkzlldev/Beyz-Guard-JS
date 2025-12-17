// Input - Kullanıcı girişi yönetimi
export class InputManager {
    constructor(canvas) {
        this.canvas = canvas;
        this.mouseX = 0;
        this.mouseY = 0;
        
        // Callbacks
        this.onSlotClick = null;
        this.onBuildSelect = null;
        this.onPauseToggle = null;
        this.onSpeedToggle = null;
        this.onDebugToggle = null;
        this.onUpgradeClick = null;
        this.onMouseMove = null;
        this.onMoveChange = null;
        
        this.selectedBuild = null;
        
        // Hareket tuşları
        this.keys = {
            up: false,
            down: false,
            left: false,
            right: false
        };
        
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        // Mouse move
        this.canvas.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            const scaleX = this.canvas.width / rect.width;
            const scaleY = this.canvas.height / rect.height;
            
            this.mouseX = (e.clientX - rect.left) * scaleX;
            this.mouseY = (e.clientY - rect.top) * scaleY;
            
            if (this.onMouseMove) {
                this.onMouseMove(this.mouseX, this.mouseY);
            }
        });
        
        // Mouse click
        this.canvas.addEventListener('click', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            const scaleX = this.canvas.width / rect.width;
            const scaleY = this.canvas.height / rect.height;
            
            const x = (e.clientX - rect.left) * scaleX;
            const y = (e.clientY - rect.top) * scaleY;
            
            if (this.onSlotClick) {
                this.onSlotClick(x, y, this.selectedBuild);
            }
        });
        
        // Keyboard
        document.addEventListener('keydown', (e) => {
            // Hareket tuşları
            if (this.handleMovementKey(e.code, true)) {
                e.preventDefault();
                return;
            }
            
            switch (e.code) {
                case 'Digit1':
                case 'Numpad1':
                    this.selectedBuild = 'tower';
                    if (this.onBuildSelect) this.onBuildSelect('tower');
                    break;
                case 'Digit2':
                case 'Numpad2':
                    this.selectedBuild = 'wall';
                    if (this.onBuildSelect) this.onBuildSelect('wall');
                    break;
                case 'Escape':
                    this.selectedBuild = null;
                    if (this.onBuildSelect) this.onBuildSelect(null);
                    break;
                case 'Space':
                    e.preventDefault();
                    if (this.onPauseToggle) this.onPauseToggle();
                    break;
                case 'KeyF':
                    if (this.onSpeedToggle) this.onSpeedToggle();
                    break;
            }
        });
        
        document.addEventListener('keyup', (e) => {
            this.handleMovementKey(e.code, false);
        });
        
        // Build panel clicks
        document.querySelectorAll('.build-option').forEach(el => {
            el.addEventListener('click', () => {
                const type = el.dataset.type;
                this.selectedBuild = type;
                if (this.onBuildSelect) this.onBuildSelect(type);
            });
        });
        
        // Upgrade clicks
        document.querySelectorAll('.upgrade-option').forEach(el => {
            el.addEventListener('click', () => {
                const upgrade = el.dataset.upgrade;
                if (this.onUpgradeClick) this.onUpgradeClick(upgrade);
            });
        });
        
        // Speed toggle click
        document.getElementById('speed-toggle')?.addEventListener('click', () => {
            if (this.onSpeedToggle) this.onSpeedToggle();
        });
        
        // Debug toggle
        document.getElementById('debug-checkbox')?.addEventListener('change', (e) => {
            if (this.onDebugToggle) this.onDebugToggle(e.target.checked);
        });
        
        // Restart button
        document.getElementById('restart-btn')?.addEventListener('click', () => {
            if (this.onRestart) this.onRestart();
        });
    }
    
    handleMovementKey(code, isDown) {
        let handled = true;
        
        switch (code) {
            case 'KeyW':
            case 'ArrowUp':
                this.keys.up = isDown;
                break;
            case 'KeyS':
            case 'ArrowDown':
                this.keys.down = isDown;
                break;
            case 'KeyA':
            case 'ArrowLeft':
                this.keys.left = isDown;
                break;
            case 'KeyD':
            case 'ArrowRight':
                this.keys.right = isDown;
                break;
            default:
                handled = false;
        }
        
        if (handled && this.onMoveChange) {
            const moveX = (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0);
            const moveY = (this.keys.down ? 1 : 0) - (this.keys.up ? 1 : 0);
            this.onMoveChange(moveX, moveY);
        }
        
        return handled;
    }
    
    getSelectedBuild() {
        return this.selectedBuild;
    }
    
    clearSelection() {
        this.selectedBuild = null;
        if (this.onBuildSelect) this.onBuildSelect(null);
    }
    
    resetMovement() {
        this.keys = { up: false, down: false, left: false, right: false };
        if (this.onMoveChange) this.onMoveChange(0, 0);
    }
}

