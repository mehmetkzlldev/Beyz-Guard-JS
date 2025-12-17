// Map - İki lane ve build slotları yönetimi
import { CONFIG } from '../config.js';
import { pointInRect } from '../utils/collision.js';

export class GameMap {
    constructor() {
        this.lanes = {
            A: { ...CONFIG.LANES.A, slots: CONFIG.LANES.A.slots.map(s => ({ ...s })) },
            B: { ...CONFIG.LANES.B, slots: CONFIG.LANES.B.slots.map(s => ({ ...s })) }
        };
        
        this.slotSize = 50;
        this.hoveredSlot = null;
    }
    
    getWaypoints(lane) {
        return this.lanes[lane].waypoints;
    }
    
    getSpawnY(lane) {
        return this.lanes[lane].waypoints[0].y;
    }
    
    getAllSlots() {
        const slots = [];
        for (const laneKey of ['A', 'B']) {
            const lane = this.lanes[laneKey];
            lane.slots.forEach((slot, index) => {
                slots.push({
                    ...slot,
                    lane: laneKey,
                    index
                });
            });
        }
        return slots;
    }
    
    getSlotAt(x, y) {
        for (const laneKey of ['A', 'B']) {
            const lane = this.lanes[laneKey];
            for (let i = 0; i < lane.slots.length; i++) {
                const slot = lane.slots[i];
                const slotX = slot.x - this.slotSize / 2;
                const slotY = slot.y - this.slotSize / 2;
                
                if (pointInRect(x, y, slotX, slotY, this.slotSize, this.slotSize)) {
                    return { slot, lane: laneKey, index: i };
                }
            }
        }
        return null;
    }
    
    setSlotBuilding(lane, index, type, building) {
        this.lanes[lane].slots[index].type = type;
        this.lanes[lane].slots[index].building = building;
    }
    
    clearSlot(lane, index) {
        this.lanes[lane].slots[index].type = null;
        this.lanes[lane].slots[index].building = null;
    }
    
    updateHover(x, y) {
        this.hoveredSlot = this.getSlotAt(x, y);
    }
    
    reset() {
        for (const laneKey of ['A', 'B']) {
            this.lanes[laneKey].slots = CONFIG.LANES[laneKey].slots.map(s => ({ ...s }));
        }
        this.hoveredSlot = null;
    }
    
    draw(ctx, debug = false, selectedBuild = null) {
        // Lane yollarını çiz
        this.drawLanes(ctx);
        
        // Slotları çiz
        this.drawSlots(ctx, selectedBuild);
        
        if (debug) {
            this.drawDebug(ctx);
        }
    }
    
    drawLanes(ctx) {
        for (const laneKey of ['A', 'B']) {
            const lane = this.lanes[laneKey];
            const waypoints = lane.waypoints;
            
            // Lane yolu
            ctx.strokeStyle = laneKey === 'A' ? 'rgba(116, 185, 255, 0.2)' : 'rgba(162, 155, 254, 0.2)';
            ctx.lineWidth = 40;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            
            ctx.beginPath();
            ctx.moveTo(CONFIG.LANES[laneKey].spawnX, waypoints[0].y);
            for (const wp of waypoints) {
                ctx.lineTo(wp.x, wp.y);
            }
            ctx.stroke();
            
            // Merkez çizgi
            ctx.strokeStyle = laneKey === 'A' ? 'rgba(116, 185, 255, 0.4)' : 'rgba(162, 155, 254, 0.4)';
            ctx.lineWidth = 2;
            ctx.setLineDash([10, 10]);
            
            ctx.beginPath();
            ctx.moveTo(CONFIG.LANES[laneKey].spawnX, waypoints[0].y);
            for (const wp of waypoints) {
                ctx.lineTo(wp.x, wp.y);
            }
            ctx.stroke();
            ctx.setLineDash([]);
        }
    }
    
    drawSlots(ctx, selectedBuild) {
        for (const laneKey of ['A', 'B']) {
            const lane = this.lanes[laneKey];
            
            for (let i = 0; i < lane.slots.length; i++) {
                const slot = lane.slots[i];
                const x = slot.x - this.slotSize / 2;
                const y = slot.y - this.slotSize / 2;
                
                const isHovered = this.hoveredSlot && 
                    this.hoveredSlot.lane === laneKey && 
                    this.hoveredSlot.index === i;
                
                const isEmpty = !slot.type;
                
                if (isEmpty) {
                    // Boş slot
                    ctx.fillStyle = isHovered ? 'rgba(0, 184, 148, 0.3)' : 'rgba(255, 255, 255, 0.1)';
                    ctx.fillRect(x, y, this.slotSize, this.slotSize);
                    
                    ctx.strokeStyle = isHovered ? '#00b894' : 'rgba(255, 255, 255, 0.3)';
                    ctx.lineWidth = isHovered ? 3 : 2;
                    ctx.setLineDash([5, 5]);
                    ctx.strokeRect(x, y, this.slotSize, this.slotSize);
                    ctx.setLineDash([]);
                    
                    // Seçili inşaat preview
                    if (isHovered && selectedBuild) {
                        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
                        ctx.font = '20px Arial';
                        ctx.textAlign = 'center';
                        ctx.textBaseline = 'middle';
                        ctx.fillText(selectedBuild === 'tower' ? '🗼' : '🧱', slot.x, slot.y);
                    }
                } else {
                    // Dolu slot - sadece kenar göster
                    if (isHovered) {
                        ctx.strokeStyle = '#4facfe';
                        ctx.lineWidth = 2;
                        ctx.strokeRect(x - 2, y - 2, this.slotSize + 4, this.slotSize + 4);
                    }
                }
            }
        }
    }
    
    drawDebug(ctx) {
        // Waypoint'leri göster
        for (const laneKey of ['A', 'B']) {
            const lane = this.lanes[laneKey];
            const waypoints = lane.waypoints;
            
            ctx.fillStyle = laneKey === 'A' ? '#74b9ff' : '#a29bfe';
            
            for (let i = 0; i < waypoints.length; i++) {
                const wp = waypoints[i];
                
                ctx.beginPath();
                ctx.arc(wp.x, wp.y, 6, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.fillStyle = '#fff';
                ctx.font = '10px monospace';
                ctx.textAlign = 'center';
                ctx.fillText(`${laneKey}${i}`, wp.x, wp.y - 12);
                ctx.fillStyle = laneKey === 'A' ? '#74b9ff' : '#a29bfe';
            }
        }
    }
}

