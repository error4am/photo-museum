import * as THREE from 'three';

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  return { canvas, ctx };
}

/* --------------------------- wood flooring --------------------------- */

export function createWoodTexture(anisotropy = 1) {
  const W = 1024;
  const H = 1024;
  const { canvas, ctx } = makeCanvas(W, H);
  const PLANKS = 8;
  const plankH = H / PLANKS;

  // Rich Walnut Base (#704B3A)
  ctx.fillStyle = '#704B3A';
  ctx.fillRect(0, 0, W, H);

  for (let i = 0; i < PLANKS; i++) {
    const y = i * plankH;
    // Subtle variation in the walnut tones
    const t = Math.random() * 30 - 15;
    const r = Math.round(112 + t);
    const g = Math.round(75 + t);
    const b = Math.round(58 + t);

    ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
    ctx.fillRect(0, y, W, plankH);

    // Natural grain
    for (let k = 0; k < 110; k++) {
      const gy = y + Math.random() * plankH;
      const alpha = 0.04 + Math.random() * 0.08;
      ctx.strokeStyle = Math.random() > 0.5 
        ? `rgba(30, 15, 5, ${alpha})` 
        : `rgba(${Math.min(255, r + 40)}, ${Math.min(255, g + 30)}, ${Math.min(255, b + 20)}, ${alpha * 0.6})`;
      ctx.lineWidth = 0.6 + Math.random() * 1.5;
      ctx.beginPath();
      const amp = 1 + Math.random() * 2;
      const freq = 0.004 + Math.random() * 0.009;
      const phase = Math.random() * Math.PI * 2;
      ctx.moveTo(0, gy);
      for (let x = 0; x <= W; x += 32) {
        ctx.lineTo(x, gy + Math.sin(x * freq + phase) * amp);
      }
      ctx.stroke();
    }

    // Plank seams
    ctx.fillStyle = 'rgba(20, 10, 5, 0.85)';
    ctx.fillRect(0, y, W, 3);
    const seamX = i % 2 === 0 ? 300 + ((i * 37) % 220) : 640 + ((i * 53) % 220);
    ctx.fillRect(seamX, y, 3, plankH);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  texture.repeat.set(4, 4);
  return texture;
}

export function createWoodBumpTexture(anisotropy = 1) {
  const W = 512; const H = 512;
  const { canvas, ctx } = makeCanvas(W, H);
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, W, H);
  const PLANKS = 8; const plankH = H / PLANKS;

  for (let i = 0; i < PLANKS; i++) {
    const y = i * plankH;
    ctx.fillStyle = '#888888';
    ctx.fillRect(0, y, W, plankH);
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, y, W, 3); 
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = anisotropy;
  texture.repeat.set(4, 4);
  return texture;
}

/* ------------------------------ rug -------------------------------- */

export function createRugTexture(anisotropy = 1) {
  const S = 512;
  const { canvas, ctx } = makeCanvas(S, S);

  // Warm Beige Base (#D9C7B5)
  ctx.fillStyle = '#D9C7B5';
  ctx.fillRect(0, 0, S, S);

  // Muted Sage Inner Border (#A7B39A)
  ctx.fillStyle = '#A7B39A';
  ctx.fillRect(34, 34, S - 68, S - 68);

  ctx.save();
  ctx.beginPath();
  ctx.rect(34, 34, S - 68, S - 68);
  ctx.clip();

  // Champagne Gold Patterns (#C6A66B)
  ctx.strokeStyle = 'rgba(198, 166, 107, 0.7)';
  ctx.lineWidth = 2.5;

  const cols = 7;
  const cell = (S - 68) / cols;
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < cols; j++) {
      const cx = 34 + cell * (i + 0.5);
      const cy = 34 + cell * (j + 0.5);
      const s = cell * 0.26;
      ctx.beginPath();
      ctx.moveTo(cx, cy - s);
      ctx.lineTo(cx + s, cy);
      ctx.lineTo(cx, cy + s);
      ctx.lineTo(cx - s, cy);
      ctx.closePath();
      ctx.stroke();
    }
  }
  ctx.restore();

  // Faint fabric noise
  for (let n = 0; n < 2000; n++) {
    ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.04})`;
    ctx.fillRect(Math.random() * S, Math.random() * S, 2, 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  return texture;
}

/* --------------------------- frame placeholder ------------------------ */

export function createPlaceholderTexture() {
  const S = 256;
  const { canvas, ctx } = makeCanvas(S, S);
  ctx.fillStyle = '#D9C7B5'; ctx.fillRect(0, 0, S, S);
  const grad = ctx.createRadialGradient(S / 2, S / 2, 10, S / 2, S / 2, S * 0.75);
  grad.addColorStop(0, 'rgba(255,255,255,0.2)');
  grad.addColorStop(1, 'rgba(120,108,92,0.2)');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, S, S);
  
  ctx.strokeStyle = 'rgba(198, 166, 107, 0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(S / 2, S / 2, 34, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(S / 2 - 16, S / 2); ctx.lineTo(S / 2 + 16, S / 2); ctx.moveTo(S / 2, S / 2 - 16); ctx.lineTo(S / 2, S / 2 + 16); ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/* ------------------------------ plaque ------------------------------- */

export function createPlaqueTexture(caption, date) {
  const W = 512; const H = 128;
  const { canvas, ctx } = makeCanvas(W, H);
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#3a2f24'); grad.addColorStop(0.5, '#241d16'); grad.addColorStop(1, '#3a2f24');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#C6A66B'; ctx.lineWidth = 3;
  ctx.strokeRect(7, 7, W - 14, H - 14);

  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const hasC = Boolean(caption && caption.trim());
  const hasD = Boolean(date && date.trim());

  if (hasC && hasD) {
    ctx.fillStyle = '#F2E8DC'; ctx.font = '600 34px Georgia, serif';
    ctx.fillText(caption, W / 2, 50);
    ctx.fillStyle = '#C6A66B'; ctx.font = '400 25px Georgia, serif';
    ctx.fillText(date, W / 2, 90);
  } else if (hasC) {
    ctx.fillStyle = '#F2E8DC'; ctx.font = '600 36px Georgia, serif';
    ctx.fillText(caption, W / 2, H / 2);
  } else if (hasD) {
    ctx.fillStyle = '#C6A66B'; ctx.font = '400 32px Georgia, serif';
    ctx.fillText(date, W / 2, H / 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}