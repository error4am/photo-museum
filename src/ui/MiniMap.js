export class MiniMap {
  constructor(rooms, canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.rooms = rooms;
    
    // Auto-calculate map scale based on room bounds
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const r of rooms) {
      minX = Math.min(minX, r.x - r.w/2); maxX = Math.max(maxX, r.x + r.w/2);
      minZ = Math.min(minZ, r.z - r.d/2); maxZ = Math.max(maxZ, r.z + r.d/2);
    }
    this.bounds = { minX, maxX, minZ, maxZ };
    
    this.scale = 4; // pixels per meter
    this.canvas.width = (maxX - minX) * this.scale + 20;
    this.canvas.height = (maxZ - minZ) * this.scale + 20;
  }

  update(playerX, playerZ, playerYaw) {
    if (!this.ctx) return;
    const { ctx, canvas, bounds, scale } = this;
    const offsetX = 10 - bounds.minX * scale;
    const offsetZ = 10 - bounds.minZ * scale;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw rooms
    for (const r of this.rooms) {
      const x = (r.x - r.w/2) * scale + offsetX;
      const z = (r.z - r.d/2) * scale + offsetZ;
      const w = r.w * scale;
      const h = r.d * scale;

      ctx.fillStyle = r.floorType === 'stone' ? '#4a5d4e' : '#3e2c1d';
      ctx.fillRect(x, z, w, h);
      
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x, z, w, h);
    }

    // Draw player
    const px = playerX * scale + offsetX;
    const pz = playerZ * scale + offsetZ;
    
    ctx.beginPath();
    ctx.arc(px, pz, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#c9a86a'; // Gold
    ctx.fill();

    // Draw view direction (yaw arrow)
    ctx.beginPath();
    ctx.moveTo(px, pz);
    // Note: playerYaw 0 faces -Z (North)
    const dirX = Math.sin(playerYaw) * 12;
    const dirZ = Math.cos(playerYaw) * 12;
    ctx.lineTo(px - dirX, pz - dirZ);
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}