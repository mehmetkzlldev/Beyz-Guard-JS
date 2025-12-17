// Object pooling sistemi - Arrow ve Coin için

export class ObjectPool {
    constructor(factory, initialSize = 50) {
        this.factory = factory;
        this.pool = [];
        this.active = [];
        
        // Başlangıç havuzu oluştur
        for (let i = 0; i < initialSize; i++) {
            this.pool.push(this.factory());
        }
    }
    
    acquire() {
        let obj;
        if (this.pool.length > 0) {
            obj = this.pool.pop();
        } else {
            obj = this.factory();
        }
        this.active.push(obj);
        return obj;
    }
    
    release(obj) {
        const index = this.active.indexOf(obj);
        if (index !== -1) {
            this.active.splice(index, 1);
            this.pool.push(obj);
        }
    }
    
    releaseAll() {
        while (this.active.length > 0) {
            this.pool.push(this.active.pop());
        }
    }
    
    getActive() {
        return this.active;
    }
    
    forEach(callback) {
        // Reverse iteration for safe removal
        for (let i = this.active.length - 1; i >= 0; i--) {
            callback(this.active[i], i);
        }
    }
    
    get activeCount() {
        return this.active.length;
    }
}

