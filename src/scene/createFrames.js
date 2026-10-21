import * as THREE from 'three';
import { createPlaceholderTexture, createPlaqueTexture } from './proceduralTextures.js';

const UNIT_PLANE = new THREE.PlaneGeometry(1, 1);
const FRAME_DEPTH = 0.065;
const BEVEL = 0.012;

function roundedRect(w, h, r) {
  const shape = new THREE.Shape();
  const x = -w / 2; const y = -h / 2; const rad = Math.min(r, w / 2, h / 2);
  shape.moveTo(x + rad, y); shape.lineTo(x + w - rad, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + rad); shape.lineTo(x + w, y + h - rad);
  shape.quadraticCurveTo(x + w, y + h, x + w - rad, y + h); shape.lineTo(x + rad, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - rad); shape.lineTo(x, y + rad);
  shape.quadraticCurveTo(x, y, x + rad, y);
  return shape;
}

export function createFrames(scene, frameDefs) {
  const group = new THREE.Group();
  scene.add(group);

  const placeholderTexture = createPlaceholderTexture();
  
  // Walnut Wood & Champagne Gold Frame Materials
  const frameMaterial = new THREE.MeshStandardMaterial({ 
    color: 0x704B3A, // Rich Walnut
    roughness: 0.55, 
    metalness: 0.0 
  });
  const goldTrimMaterial = new THREE.MeshStandardMaterial({ 
    color: 0xC6A66B, // Champagne Gold
    roughness: 0.35, 
    metalness: 0.6 
  });
  const matBoardMaterial = new THREE.MeshStandardMaterial({ 
    color: 0xF2E8DC, // Warm Ivory Matting
    roughness: 0.9 
  });
  const glassMaterial = new THREE.MeshStandardMaterial({ 
    color: 0xffffff, 
    transparent: true, 
    opacity: 0.06, 
    roughness: 0.02, 
    metalness: 0.1,
    depthWrite: false 
  });

  const slots = [];

  for (const def of frameDefs) {
    slots.push(buildSlot(def));
  }

  function buildSlot(def) {
    const border = Math.max(0.06, Math.min(def.w, def.h) * 0.075);
    const goldBorder = border * 0.35;
    const innerW = def.w - border * 2;
    const innerH = def.h - border * 2;
    
    const margin = Math.min(innerW, innerH) * 0.07;
    const availW = innerW - margin * 2;
    const availH = innerH - margin * 2;

    const frameGroup = new THREE.Group();
    
    let px, pz, rotY;
    const offset = 0.152; 
    if (def.wall === 'north') { px = def.roomX + def.along; pz = def.roomZ - def.roomD/2 + offset; rotY = 0; }
    else if (def.wall === 'south') { px = def.roomX + def.along; pz = def.roomZ + def.roomD/2 - offset; rotY = Math.PI; }
    else if (def.wall === 'west') { px = def.roomX - def.roomW/2 + offset; pz = def.roomZ + def.along; rotY = Math.PI / 2; }
    else if (def.wall === 'east') { px = def.roomX + def.roomW/2 - offset; pz = def.roomZ + def.along; rotY = -Math.PI / 2; }

    frameGroup.position.set(px, def.y, pz);
    frameGroup.rotation.y = rotY;
    group.add(frameGroup);

    // 1. Outer Wood Frame
    const outer = roundedRect(def.w, def.h, 0.025);
    const hole = roundedRect(innerW, innerH, 0.008);
    outer.holes.push(hole);
    const shellGeo = new THREE.ExtrudeGeometry(outer, { depth: FRAME_DEPTH, bevelEnabled: true, bevelThickness: BEVEL, bevelSize: 0.01, bevelSegments: 2, curveSegments: 6, steps: 1 });
    shellGeo.translate(0, 0, BEVEL);
    const shell = new THREE.Mesh(shellGeo, frameMaterial);
    shell.position.z = 0.002;
    shell.castShadow = true; shell.receiveShadow = true;
    frameGroup.add(shell);

    // 2. Inner Gold Trim
    const goldOuter = roundedRect(innerW, innerH, 0.01);
    const goldHole = roundedRect(innerW - goldBorder * 2, innerH - goldBorder * 2, 0.005);
    goldOuter.holes.push(goldHole);
    const goldGeo = new THREE.ExtrudeGeometry(goldOuter, { depth: 0.015, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 1 });
    goldGeo.translate(0, 0, 0.015);
    const goldTrim = new THREE.Mesh(goldGeo, goldTrimMaterial);
    goldTrim.position.z = 0.015;
    frameGroup.add(goldTrim);

    // 3. Mat Board
    const matBoard = new THREE.Mesh(new THREE.PlaneGeometry(innerW - goldBorder * 2, innerH - goldBorder * 2), matBoardMaterial);
    matBoard.position.z = 0.030; matBoard.receiveShadow = true;
    frameGroup.add(matBoard);

    // 4. Photo Mesh
    const photoMaterial = new THREE.MeshStandardMaterial({ map: placeholderTexture, roughness: 0.86, emissive: 0xffffff, emissiveMap: placeholderTexture, emissiveIntensity: 0.1 });
    const photoMesh = new THREE.Mesh(UNIT_PLANE, photoMaterial);
    photoMesh.position.z = 0.038; photoMesh.scale.set(availW, availH, 1);
    frameGroup.add(photoMesh);

    // 5. Glass
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(innerW, innerH), glassMaterial);
    glass.position.z = FRAME_DEPTH + BEVEL * 2 - 0.004;
    frameGroup.add(glass);

    // 6. Plaque
    const plaqueMaterial = new THREE.MeshStandardMaterial({ color: 0x2a221a, roughness: 0.45, metalness: 0.12, emissive: 0xffffff, emissiveIntensity: 0.22 });
    const plaqueMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.40, 0.10), plaqueMaterial);
    plaqueMesh.position.set(0, -def.h / 2 - 0.145, 0.012); plaqueMesh.visible = false;
    frameGroup.add(plaqueMesh);

    let photo = null; let plaqueTexture = null;

    const slot = {
      id: def.id, group: frameGroup, photoMesh, photoArea: { w: availW, h: availH },
      get photo() { return photo; },
      get hasPhoto() { return photo !== null; },
      setPhoto(nextPhoto) {
        photo = nextPhoto;
        const aspect = nextPhoto.width / nextPhoto.height;
        const availAspect = availW / availH;
        let pw, ph;
        if (aspect >= availAspect) { pw = availW; ph = availW / aspect; } 
        else { ph = availH; pw = availH * aspect; }
        photoMesh.scale.set(pw, ph, 1);
        photoMaterial.map = nextPhoto.texture; photoMaterial.emissiveMap = nextPhoto.texture; photoMaterial.needsUpdate = true;
        slot.setCaption(nextPhoto.caption, nextPhoto.date);
      },
      clearPhoto() {
        photo = null; photoMesh.scale.set(availW, availH, 1);
        photoMaterial.map = placeholderTexture; photoMaterial.emissiveMap = placeholderTexture; photoMaterial.needsUpdate = true;
        slot.setCaption('', '');
      },
      setCaption(caption, date) {
        const c = (caption || '').trim(); const d = (date || '').trim();
        if (!c && !d) { plaqueMesh.visible = false; if (plaqueTexture) { plaqueTexture.dispose(); plaqueTexture = null; } return; }
        const next = createPlaqueTexture(c, d);
        if (plaqueTexture) plaqueTexture.dispose();
        plaqueTexture = next;
        plaqueMaterial.map = next; plaqueMaterial.emissiveMap = next; plaqueMaterial.needsUpdate = true; plaqueMesh.visible = true;
      },
      setHover(active) { photoMaterial.emissiveIntensity = active ? 0.5 : 0.1; }
    };

    photoMesh.userData.slot = slot;
    return slot;
  }

  return slots;
}