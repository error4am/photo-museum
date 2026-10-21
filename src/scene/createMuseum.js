import * as THREE from 'three';
import { LAYOUT } from './layout.js';
import { createWoodTexture, createWoodBumpTexture, createRugTexture } from './proceduralTextures.js';
import { createFrames } from './createFrames.js';

export function createMuseum(scene, renderer) {
  const anisotropy = renderer ? renderer.capabilities.getMaxAnisotropy() : 1;
  const colliders = [];
  const root = new THREE.Group();
  scene.add(root);

  const woodTex = createWoodTexture(anisotropy);
  const woodBump = createWoodBumpTexture(anisotropy);
  
  const matWood = new THREE.MeshStandardMaterial({ map: woodTex, bumpMap: woodBump, bumpScale: 0.02, roughness: 0.5, metalness: 0.05 });
  const matCeiling = new THREE.MeshStandardMaterial({ color: 0xD9C7B5, roughness: 0.95 });
  const matTrim = new THREE.MeshStandardMaterial({ color: 0xC6A66B, roughness: 0.4, metalness: 0.3 });
  const matWainscot = new THREE.MeshStandardMaterial({ color: 0xA7B39A, roughness: 0.8 });
  const matGoldAccent = new THREE.MeshStandardMaterial({ color: 0xC6A66B, roughness: 0.3, metalness: 0.6 });

  const allFrameDefs = [];

  for (let i = 0; i < LAYOUT.rooms.length; i++) {
    const room = LAYOUT.rooms[i];
    const zFightOffset = i * 0.001; 
    
    buildRoom(room, root, colliders, { matWood, matCeiling, matTrim, matWainscot }, zFightOffset);
    
    for (const f of room.frames) {
      allFrameDefs.push({ ...f, roomId: room.id, roomX: room.x, roomZ: room.z, roomW: room.w, roomD: room.d });
    }

    addLighting(room, root);
    addFurniture(room, root, colliders, matGoldAccent, anisotropy);
    addDecorations(room, root, matTrim, matGoldAccent);
  }

  const frames = createFrames(scene, allFrameDefs);
  return { colliders, frames };
}

function buildRoom(room, root, colliders, mats, offset) {
  const { x, z, w, d, height, wallColor } = room;
  const t = 0.3; 
  const matWall = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.95, metalness: 0.0 });

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mats.matWood);
  floor.rotation.x = -Math.PI / 2; floor.position.set(x, offset, z); floor.receiveShadow = true;
  root.add(floor);

  if (room.id === 'main-gallery' || room.id === 'lounge') {
    buildCofferedCeiling(room, root, mats.matCeiling, mats.matTrim);
  } else {
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mats.matCeiling);
    ceil.rotation.x = Math.PI / 2; ceil.position.set(x, height - offset, z); ceil.receiveShadow = true;
    root.add(ceil);
  }

  buildWallWithDoors(root, 'north', x, z - d/2 + offset, w, height, t, matWall, room.doors, colliders, mats);
  buildWallWithDoors(root, 'south', x, z + d/2 - offset, w, height, t, matWall, room.doors, colliders, mats);
  buildWallWithDoors(root, 'west',  x - w/2 + offset, z, d, height, t, matWall, room.doors, colliders, mats);
  buildWallWithDoors(root, 'east',  x + w/2 - offset, z, d, height, t, matWall, room.doors, colliders, mats);
}

function buildCofferedCeiling(room, root, matCeiling, matTrim) {
  const { x, z, w, d, height } = room;
  
  const base = new THREE.Mesh(new THREE.PlaneGeometry(w, d), matCeiling);
  base.rotation.x = Math.PI / 2; base.position.set(x, height, z); base.receiveShadow = true;
  root.add(base);

  const beamW = 0.4;
  const beamH = 0.3; 
  
  for (let bx = -w/2 + 2; bx < w/2; bx += 4) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(beamW, beamH, d), matTrim);
    beam.position.set(x + bx, height - beamH/2, z);
    beam.castShadow = true; beam.receiveShadow = true;
    root.add(beam);
  }
  
  for (let bz = -d/2 + 2; bz < d/2; bz += 4) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(w, beamH, beamW), matTrim);
    beam.position.set(x, height - beamH/2, z + bz);
    beam.castShadow = true; beam.receiveShadow = true;
    root.add(beam);
  }
}

function buildWallWithDoors(root, side, cx, cz, length, height, thickness, mat, doors, colliders, mats) {
  const isHorizontal = side === 'north' || side === 'south';
  const roomDoors = doors.filter(d => d.side === side).sort((a, b) => a.offset - b.offset);

  let currentOffset = -length / 2;
  const segments = [];

  for (const door of roomDoors) {
    const doorStart = door.offset - door.width / 2;
    const doorEnd = door.offset + door.width / 2;
    if (doorStart > currentOffset) segments.push({ start: currentOffset, end: doorStart, h: height, y: height / 2 });
    segments.push({ start: doorStart, end: doorEnd, h: height - door.height, y: door.height + (height - door.height) / 2, isLintel: true, door });
    currentOffset = doorEnd;
  }

  if (currentOffset < length / 2) segments.push({ start: currentOffset, end: length / 2, h: height, y: height / 2 });

  for (const seg of segments) {
    const segW = seg.end - seg.start;
    const segCx = (seg.start + seg.end) / 2;
    let bw = isHorizontal ? segW : thickness;
    let bd = isHorizontal ? thickness : segW;
    let bx = isHorizontal ? cx + segCx : cx;
    let bz = isHorizontal ? cz : cz + segCx;

    const mesh = new THREE.Mesh(new THREE.BoxGeometry(bw, seg.h, bd), mat);
    mesh.position.set(bx, seg.y, bz);
    mesh.castShadow = true; mesh.receiveShadow = true;
    root.add(mesh);

    if (!seg.isLintel) {
      colliders.push({ minX: bx - bw / 2, maxX: bx + bw / 2, minZ: bz - bd / 2, maxZ: bz + bd / 2 });
      
      const trimT = 0.04;
      const wallInnerOffset = thickness / 2 + trimT / 2;
      let trimX = bx;
      let trimZ = bz;
      if (isHorizontal) trimZ = side === 'north' ? cz + wallInnerOffset : cz - wallInnerOffset;
      else trimX = side === 'east' ? cx - wallInnerOffset : cx + wallInnerOffset;
      
      let trimW = isHorizontal ? segW : trimT;
      let trimD = isHorizontal ? trimT : segW;

      const skirt = new THREE.Mesh(new THREE.BoxGeometry(trimW, 0.15, trimD), mats.matTrim);
      skirt.position.set(trimX, 0.075, trimZ); root.add(skirt);
      
      const wain = new THREE.Mesh(new THREE.BoxGeometry(trimW, 0.9, trimD), mats.matWainscot);
      wain.position.set(trimX, 0.15 + 0.45, trimZ); root.add(wain);
      
      const rail = new THREE.Mesh(new THREE.BoxGeometry(trimW, 0.08, trimD), mats.matTrim);
      rail.position.set(trimX, 1.05 + 0.04, trimZ); root.add(rail);
      
      const crown = new THREE.Mesh(new THREE.BoxGeometry(trimW, 0.12, trimD), mats.matTrim);
      crown.position.set(trimX, height - 0.06, trimZ); root.add(crown);
    } else {
      const door = seg.door;
      const frameW = 0.08;
      const frameD = thickness + 0.04; 
      
      const topGeo = new THREE.BoxGeometry(isHorizontal ? door.width + frameW*2 : frameD, frameW, isHorizontal ? frameD : door.width + frameW*2);
      const topMesh = new THREE.Mesh(topGeo, mats.matTrim);
      if (isHorizontal) topMesh.position.set(cx + door.offset, door.height + frameW/2, cz);
      else topMesh.position.set(cx, door.height + frameW/2, cz + door.offset);
      root.add(topMesh);

      for (const dir of [-1, 1]) {
          const sideGeo = new THREE.BoxGeometry(isHorizontal ? frameW : frameD, door.height, isHorizontal ? frameD : frameW);
          const sideMesh = new THREE.Mesh(sideGeo, mats.matTrim);
          if (isHorizontal) sideMesh.position.set(cx + door.offset + dir * (door.width/2 + frameW/2), door.height/2, cz);
          else sideMesh.position.set(cx, door.height/2, cz + door.offset + dir * (door.width/2 + frameW/2));
          root.add(sideMesh);
      }
    }
  }
}

function addDecorations(room, root, matTrim, matGoldAccent) {
  if (room.id === 'main-gallery' || room.id === 'portrait-gallery') {
    const colRad = 0.25;
    const positions = room.id === 'main-gallery' 
      ? [{x: -5, z: -5}, {x: 5, z: -5}, {x: -5, z: 5}, {x: 5, z: 5}]
      : [{x: -4, z: -5}, {x: 4, z: -5}, {x: -4, z: 5}, {x: 4, z: 5}];

    for (const pos of positions) {
      const shaftH = room.height + 0.5;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(colRad, colRad * 1.1, shaftH, 16), matTrim);
      col.position.set(room.x + pos.x, (shaftH / 2) - 0.5, room.z + pos.z); 
      col.castShadow = true; root.add(col);
      
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.15, 0.6), matTrim);
      base.position.set(room.x + pos.x, 0.075, room.z + pos.z); root.add(base);
      
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.15, 0.6), matTrim);
      cap.position.set(room.x + pos.x, room.height - 0.075, room.z + pos.z); 
      root.add(cap);

      // Subtle champagne-gold accent glow around columns
      const accentLight = new THREE.PointLight(0xC6A66B, 0.5, 2.5, 2);
      accentLight.position.set(room.x + pos.x, room.height - 0.2, room.z + pos.z);
      root.add(accentLight);
    }
  }
}

function createSconce(parent, x, y, z, rotY) {
  // Tiny golden fixture
  const fixtureMat = new THREE.MeshStandardMaterial({ color: 0xC6A66B, metalness: 0.8, roughness: 0.2 });
  const fixture = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.15, 8), fixtureMat);
  fixture.position.set(x, y, z);
  fixture.rotation.y = rotY;
  parent.add(fixture);

  // Emissive glow bulb (warm white)
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffeedd }));
  bulb.position.set(x, y + 0.05, z);
  parent.add(bulb);

  // Soft golden point light with natural falloff
  const light = new THREE.PointLight(0xffcca8, 0.6, 3.5, 2);
  light.position.set(x, y + 0.1, z);
  parent.add(light);
}

function addLighting(room, root) {
  // Main room fill light (Warm 2700K-3000K, soft)
  let roomColor = 0xffd4b0; 
  let roomIntensity = 0.8; // Softer intensity to prevent hotspots
  let roomDistance = Math.max(room.w, room.d) * 1.2;

  if (room.lightPreset === 'intimate') {
    roomColor = 0xffb380; // Warmer amber for cozy bedroom
    roomIntensity = 0.5;
    roomDistance = Math.max(room.w, room.d) * 0.8;
  } else if (room.lightPreset === 'gallery') {
    roomColor = 0xffe0c0; 
    roomIntensity = 1.0;
  }
  
  const light = new THREE.PointLight(roomColor, roomIntensity, roomDistance, 1.5); // Softer decay
  light.position.set(room.x, room.height - 0.6, room.z);
  light.castShadow = true; 
  light.shadow.mapSize.width = 1024;
  light.shadow.mapSize.height = 1024;
  light.shadow.bias = -0.001;
  root.add(light);

  // Lounge overhead
  if (room.id === 'lounge') {
    const loungeLight = new THREE.PointLight(0xffd4b0, 1.2, 8, 2);
    loungeLight.position.set(room.x, room.height - 1.5, room.z);
    root.add(loungeLight);
  }

  // Wall Sconces (Corridor & Gallery)
  if (room.id === 'corridor') {
    for (let zOffset = -5; zOffset <= 5; zOffset += 10) {
      createSconce(root, room.x + room.w/2 - 0.2, 2.2, room.z + zOffset, -Math.PI/2);
      createSconce(root, room.x - room.w/2 + 0.2, 2.2, room.z + zOffset, Math.PI/2);
    }
  }

  if (room.id === 'main-gallery') {
    for (let xOffset = -8; xOffset <= 8; xOffset += 8) {
      if (xOffset === 0) continue; 
      createSconce(root, room.x + xOffset, 2.8, room.z - room.d/2 + 0.2, 0);
      createSconce(root, room.x + xOffset, 2.8, room.z + room.d/2 - 0.2, Math.PI);
    }
  }

  // Frame Spotlights (Subtle warm spotlights)
  if (room.frames.length > 0) {
    for (const f of room.frames) {
      // Narrower angle (Math.PI / 7) and high penumbra (0.7) for a soft, focused glow
      const spot = new THREE.SpotLight(0xffeedd, 1.8, 8, Math.PI / 7, 0.7, 1.5);
      let sx = room.x, sz = room.z;
      const offset = 1.5;
      if (f.wall === 'north') { sx += f.along; sz -= room.d/2 - offset; }
      else if (f.wall === 'south') { sx += f.along; sz += room.d/2 - offset; }
      else if (f.wall === 'west') { sx -= room.w/2 - offset; sz += f.along; }
      else if (f.wall === 'east') { sx += room.w/2 - offset; sz += f.along; }
      spot.position.set(sx, room.height - 0.5, sz);
      
      let tx = room.x, tz = room.z;
      if (f.wall === 'north') { tx += f.along; tz -= room.d/2; }
      else if (f.wall === 'south') { tx += f.along; tz += room.d/2; }
      else if (f.wall === 'west') { tx -= room.w/2; tz += f.along; }
      else if (f.wall === 'east') { tx += room.w/2; tz += f.along; }
      spot.target.position.set(tx, f.y, tz);
      root.add(spot); root.add(spot.target);
    }
  }

  // Special Room Spotlight (Warm instead of pure white)
  if (room.id === 'special-room') {
    const displaySpot = new THREE.SpotLight(0xffeedd, 2.5, 10, Math.PI / 6, 0.6, 1);
    displaySpot.position.set(room.x, room.height - 0.5, room.z);
    displaySpot.target.position.set(room.x, 1.0, room.z);
    root.add(displaySpot); root.add(displaySpot.target);
  }
}

function createSofa(x, z, rotY, width, colorHex) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.rotation.y = rotY;

  const baseMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.9 });
  const cushionMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 1.0 });
  const legMat = new THREE.MeshStandardMaterial({ color: 0x704B3A, roughness: 0.7 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(width, 0.3, 1.0), baseMat);
  base.position.y = 0.15; group.add(base);

  for (const dx of [-width/2 + 0.2, width/2 - 0.2]) {
    for (const dz of [-0.4, 0.4]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.03, 0.15, 8), legMat);
      leg.position.set(dx, 0.075, dz); group.add(leg);
    }
  }

  const back = new THREE.Mesh(new THREE.BoxGeometry(width, 0.6, 0.2), baseMat);
  back.position.set(0, 0.6, -0.4); group.add(back);

  for (const dx of [-width/2 + 0.1, width/2 - 0.1]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.4, 1.0), baseMat);
    arm.position.set(dx, 0.4, 0); group.add(arm);
  }

  const numCushions = width > 2 ? 3 : 2;
  const cWidth = (width - 0.4) / numCushions;
  for (let i = 0; i < numCushions; i++) {
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(cWidth - 0.05, 0.15, 0.8), cushionMat);
    cushion.position.set(-width/2 + 0.2 + cWidth/2 + i * cWidth, 0.35, 0.05);
    group.add(cushion);
  }

  return group;
}

function addFurniture(room, root, colliders, matGold, anisotropy) {
  if (room.id === 'entrance') {
    const deskMat = new THREE.MeshStandardMaterial({ color: 0x704B3A, roughness: 0.6 });
    const desk = new THREE.Mesh(new THREE.BoxGeometry(4, 1.0, 1.2), deskMat);
    desk.position.set(room.x + 5, 0.5, room.z + 3); root.add(desk);
    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.05, 1.4), matGold);
    deskTop.position.set(room.x + 5, 1.025, room.z + 3); root.add(deskTop);
    colliders.push({ minX: room.x + 2.9, maxX: room.x + 7.1, minZ: room.z + 2.3, maxZ: room.z + 3.7 });

    const potMat = new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.9 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0xA7B39A, roughness: 0.8 }); 
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.5, 1.2, 12), potMat);
    pot.position.set(room.x - 7, 0.6, room.z + 5); root.add(pot);
    const leaves = new THREE.Mesh(new THREE.SphereGeometry(1.2, 12, 12), leafMat);
    leaves.position.set(room.x - 7, 2.0, room.z + 5); root.add(leaves);
    colliders.push({ minX: room.x - 7.6, maxX: room.x - 6.4, minZ: room.z + 4.4, maxZ: room.z + 5.6 });
  }

  if (room.id === 'main-gallery') {
    const benchMat = new THREE.MeshStandardMaterial({ color: 0x704B3A, roughness: 0.6 });
    for (const dx of [-3.5, 3.5]) {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.1, 0.8), benchMat);
      bench.position.set(room.x + dx, 0.45, room.z); root.add(bench);
      const leg1 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.4, 0.7), benchMat);
      leg1.position.set(room.x + dx - 1.0, 0.2, room.z); root.add(leg1);
      const leg2 = leg1.clone(); leg2.position.x = room.x + dx + 1.0; root.add(leg2);
      colliders.push({ minX: room.x + dx - 1.25, maxX: room.x + dx + 1.25, minZ: room.z - 0.4, maxZ: room.z + 0.4 });
    }
  }

  if (room.id === 'lounge') {
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x704B3A, roughness: 0.7 });
    const rugTex = createRugTexture(anisotropy);
    const rugMat = new THREE.MeshStandardMaterial({ map: rugTex, roughness: 1.0 });

    const rug = new THREE.Mesh(new THREE.PlaneGeometry(10, 8), rugMat);
    rug.rotation.x = -Math.PI / 2; rug.position.set(room.x, 0.02, room.z); root.add(rug);

    const sofa = createSofa(room.x, room.z + 2.5, 0, 3.5, 0xA7B39A); 
    root.add(sofa);
    colliders.push({ minX: room.x - 1.8, maxX: room.x + 1.8, minZ: room.z + 1.8, maxZ: room.z + 3.2 });

    const chair1 = createSofa(room.x - 3.5, room.z - 1.0, -Math.PI / 2, 1.5, 0xD6A6AD);
    root.add(chair1);
    colliders.push({ minX: room.x - 4.2, maxX: room.x - 2.8, minZ: room.z - 1.8, maxZ: room.z - 0.2 });

    const chair2 = createSofa(room.x + 3.5, room.z - 1.0, Math.PI / 2, 1.5, 0xD6A6AD);
    root.add(chair2);
    colliders.push({ minX: room.x + 2.8, maxX: room.x + 4.2, minZ: room.z - 1.8, maxZ: room.z - 0.2 });

    const table = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.1, 1.6), woodMat);
    table.position.set(room.x, 0.45, room.z - 0.5); root.add(table);
    const tLeg1 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.4, 1.4), woodMat);
    tLeg1.position.set(room.x - 1.4, 0.2, room.z - 0.5); root.add(tLeg1);
    const tLeg2 = tLeg1.clone(); tLeg2.position.x = room.x + 1.4; root.add(tLeg2);
    colliders.push({ minX: room.x - 1.5, maxX: room.x + 1.5, minZ: room.z - 1.3, maxZ: room.z + 0.3 });

    const shelfMat = new THREE.MeshStandardMaterial({ color: 0x704B3A, roughness: 0.8 });
    for (const dx of [-5, 5]) {
      const bx = room.x + dx;
      const bz = room.z - room.d/2 + 0.25;
      
      const frame = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.6, 0.2), shelfMat);
      frame.position.set(bx, 1.3, bz); root.add(frame);

      for (let y = 0.2; y <= 2.4; y += 0.55) {
        const board = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.05, 0.4), shelfMat);
        board.position.set(bx, y, bz + 0.1); root.add(board);
        
        let currentX = bx - 1.4;
        for (let b = 0; b < 8; b++) {
          const w = 0.1 + Math.random() * 0.15;
          const h = 0.25 + Math.random() * 0.15;
          const bookMat = new THREE.MeshStandardMaterial({ color: Math.random() > 0.5 ? 0xD6A6AD : 0xA7B39A });
          const book = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.25), bookMat);
          book.position.set(currentX + w/2, y + 0.025 + h/2, bz + 0.15); 
          root.add(book);
          currentX += w + 0.02;
        }
      }
      colliders.push({ minX: bx - 1.6, maxX: bx + 1.6, minZ: bz - 0.2, maxZ: bz + 0.3 });
    }
  }

  if (room.id === 'corridor') {
    const pedestalMat = new THREE.MeshStandardMaterial({ color: 0xD9C7B5, roughness: 0.6 });
    for (const dz of [-5, 5]) {
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.5, 1.0, 12), pedestalMat);
      ped.position.set(room.x + room.w/2 - 1.0, 0.5, room.z + dz); root.add(ped);
      
      const art = new THREE.Mesh(new THREE.TorusKnotGeometry(0.2, 0.06, 32, 8), matGold);
      art.position.set(room.x + room.w/2 - 1.0, 1.3, room.z + dz); root.add(art);
      
      colliders.push({ minX: room.x + room.w/2 - 1.4, maxX: room.x + room.w/2 - 0.6, minZ: room.z + dz - 0.4, maxZ: room.z + dz + 0.4 });
    }
  }

  if (room.id === 'bedroom') {
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x704B3A, roughness: 0.7 }); 
    const sheetMat = new THREE.MeshStandardMaterial({ color: 0xD9C7B5, roughness: 0.9 }); 
    const pillowMat = new THREE.MeshStandardMaterial({ color: 0xF2E8DC, roughness: 1.0 }); 
    const blanketMat = new THREE.MeshStandardMaterial({ color: 0xA7B39A, roughness: 1.0 }); 

    const rug = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshStandardMaterial({ color: 0xD9C7B5, roughness: 1.0 }));
    rug.rotation.x = -Math.PI / 2; rug.position.set(room.x, 0.02, room.z + 1); root.add(rug);

    const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.4, 3.2), woodMat);
    bedFrame.position.set(room.x, 0.2, room.z + 4.0); root.add(bedFrame);

    const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.3, 3.0), sheetMat);
    mattress.position.set(room.x, 0.55, room.z + 4.0); root.add(mattress);

    const blanket = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.1, 2.0), blanketMat);
    blanket.position.set(room.x, 0.72, room.z + 4.5); root.add(blanket);

    const pillow1 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.15, 0.5), pillowMat);
    pillow1.position.set(room.x - 0.5, 0.75, room.z + 2.7); root.add(pillow1);
    const pillow2 = pillow1.clone(); pillow2.position.x = room.x + 0.5; root.add(pillow2);

    const headboard = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.8, 0.15), woodMat);
    headboard.position.set(room.x, 0.9, room.z + 5.7); root.add(headboard);

    const wardrobe = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.4, 0.6), woodMat);
    wardrobe.position.set(room.x - 4.5, 1.2, room.z - 6.5); root.add(wardrobe);
    colliders.push({ minX: room.x - 5.5, maxX: room.x - 3.5, minZ: room.z - 6.8, maxZ: room.z - 6.2 });

    for (const dx of [-2.0, 2.0]) {
      const stand = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.6, 0.7), woodMat);
      stand.position.set(room.x + dx, 0.3, room.z + 5.3); root.add(stand);
      
      const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.1, 0.5, 8), woodMat);
      lampBase.position.set(room.x + dx, 0.85, room.z + 5.3); root.add(lampBase);
      
      const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.25, 0.3, 12), new THREE.MeshStandardMaterial({ color: 0xF2E8DC, emissive: 0xC6A66B, emissiveIntensity: 0.6 }));
      lampShade.position.set(room.x + dx, 1.2, room.z + 5.3); root.add(lampShade);
      
      const lampLight = new THREE.PointLight(0xffccaa, 1.0, 5, 2);
      lampLight.position.set(room.x + dx, 1.2, room.z + 5.3); root.add(lampLight);
    }

    colliders.push({ minX: room.x - 1.4, maxX: room.x + 1.4, minZ: room.z + 2.3, maxZ: room.z + 5.8 });
    colliders.push({ minX: room.x - 2.4, maxX: room.x - 1.6, minZ: room.z + 4.9, maxZ: room.z + 5.7 });
    colliders.push({ minX: room.x + 1.6, maxX: room.x + 2.4, minZ: room.z + 4.9, maxZ: room.z + 5.7 });
  }

  if (room.id === 'special-room') {
    const pedestalMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.3, metalness: 0.8 });
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 1.0, 32), pedestalMat);
    ped.position.set(room.x, 0.5, room.z); root.add(ped);
    
    const glassCase = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 1.5, 32), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.1, roughness: 0.05 }));
    glassCase.position.set(room.x, 1.75, room.z); root.add(glassCase);
    
    const displayItem = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5, 0), matGold);
    displayItem.position.set(room.x, 2.0, room.z); root.add(displayItem);
    
    colliders.push({ minX: room.x - 1.5, maxX: room.x + 1.5, minZ: room.z - 1.5, maxZ: room.z + 1.5 });
  }

  if (room.id === 'portrait-gallery') {
    const benchMat = new THREE.MeshStandardMaterial({ color: 0x704B3A, roughness: 0.6 });
    const bench = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.1, 1.0), benchMat);
    bench.position.set(room.x, 0.45, room.z); root.add(bench);
    const leg1 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.4, 0.8), benchMat);
    leg1.position.set(room.x - 1.4, 0.2, room.z); root.add(leg1);
    const leg2 = leg1.clone(); leg2.position.x = room.x + 1.4; root.add(leg2);
    colliders.push({ minX: room.x - 1.75, maxX: room.x + 1.75, minZ: room.z - 0.5, maxZ: room.z + 0.5 });
  }
}