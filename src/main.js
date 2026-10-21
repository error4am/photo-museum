import * as THREE from 'three';
import './ui/styles.css';

import { createScene } from './scene/createScene.js';
import { createMuseum } from './scene/createMuseum.js';
import { createLighting } from './scene/createLighting.js';
import { FirstPersonController } from './controls/FirstPersonController.js';
import { PhotoManager } from './photos/PhotoManager.js';
import { PhotoViewer } from './photos/PhotoViewer.js';
import { createUI } from './ui/createUI.js';
import { MiniMap } from './ui/MiniMap.js';
import { LAYOUT } from './scene/layout.js';

const canvas = document.getElementById('museum-canvas');
const { renderer, scene, camera } = createScene(canvas);

const { colliders, frames } = createMuseum(scene, renderer);
createLighting(scene); 
const ui = createUI();

const mapDiv = document.createElement('div');
mapDiv.className = 'minimap-container';
mapDiv.innerHTML = '<canvas id="minimap-canvas"></canvas>';
document.getElementById('app').appendChild(mapDiv);
const miniMap = new MiniMap(LAYOUT.rooms, 'minimap-canvas');

// SPAWN IN THE ENTRANCE HALL
const controller = new FirstPersonController(camera, renderer.domElement, colliders, {
  position: new THREE.Vector3(0, 1.65, 18), 
  yaw: 0,
  pitch: 0
});

controller.onLockChange = (locked) => {
  ui.crosshair.classList.toggle('is-visible', locked);
  ui.hud.classList.toggle('is-locked', locked);
  ui.setResumeHint(!locked && !ui.welcomeVisible && !ui.viewerVisible);
  if (locked) ui.setResumeHint(false);
};

const photoManager = new PhotoManager(frames, {
  maxAnisotropy: renderer.capabilities.getMaxAnisotropy(),
  onChange: (filled, total) => ui.setPhotoCount(filled, total)
});
ui.setPhotoCount(0, frames.length);

let replaceTarget = null;

const viewer = new PhotoViewer(ui.viewer, {
  onClose: () => { viewer.close(); ui.setResumeHint(true); },
  onReplace: (frame) => { replaceTarget = frame; ui.fileInput.click(); },
  onRemove: (frame) => { photoManager.clearFrame(frame); viewer.refresh(); },
  onMeta: (frame, caption, date) => { frame.setCaption(caption, date); }
});

ui.fileInput.addEventListener('change', async (event) => {
  const files = Array.from(event.target.files || []);
  if (files.length === 0) return;

  const target = replaceTarget;
  replaceTarget = null;
  ui.fileInput.value = '';

  try {
    if (target) {
      await photoManager.replaceInFrame(target, files[0]);
      viewer.refresh();
    } else {
      const result = await photoManager.addFiles(files);
      if (result.skipped > 0) ui.flashStatus(`Only ${result.added} photos added — all frames full.`);
      else if (result.errors.length > 0) ui.flashStatus(`${result.errors.length} file(s) failed.`);
    }
  } catch (err) {
    ui.flashStatus('That file could not be read.');
  }
});

ui.onEnter = () => { ui.hideWelcome(); ui.setResumeHint(false); controller.lock(); };
ui.onAddPhotos = () => { replaceTarget = null; ui.fileInput.click(); };
ui.onClearAll = () => { photoManager.clearAll(); ui.flashStatus('All photographs removed.'); };

renderer.domElement.addEventListener('pointerdown', () => {
  if (controller.isLocked) { if (hoveredFrame) openViewer(hoveredFrame); }
  else if (!ui.welcomeVisible && !ui.viewerVisible) { controller.lock(); }
});

window.addEventListener('keydown', (event) => {
  if (event.code === 'Escape' && ui.viewerVisible) { viewer.close(); ui.setResumeHint(true); }
});

const raycaster = new THREE.Raycaster();
const CENTER_NDC = new THREE.Vector2(0, 0);
const photoMeshes = frames.map((f) => f.photoMesh);
let hoveredFrame = null;

function setHovered(frame) {
  if (frame === hoveredFrame) return;
  if (hoveredFrame) hoveredFrame.setHover(false);
  hoveredFrame = frame;
  if (hoveredFrame) hoveredFrame.setHover(true);
  ui.crosshair.classList.toggle('is-active', Boolean(frame));
  ui.setHint(frame ? (frame.hasPhoto ? 'Click to view photograph' : 'Click to add a photograph') : '');
}

function updateInteraction() {
  if (!controller.isLocked) { setHovered(null); return; }
  raycaster.setFromCamera(CENTER_NDC, camera);
  const hits = raycaster.intersectObjects(photoMeshes, false);
  setHovered(hits.length > 0 ? hits[0].object.userData.slot : null);
}

function openViewer(frame) {
  if (document.pointerLockElement) document.exitPointerLock();
  setHovered(null); viewer.open(frame); ui.setResumeHint(false);
}

function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setSize(window.innerWidth, window.innerHeight);
}
window.addEventListener('resize', onResize);

let lastTime = performance.now();
let rafId = null;
let running = false;

function tick(now) {
  rafId = requestAnimationFrame(tick);
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  controller.update(dt);
  updateInteraction();
  
  if (controller.enabled) {
    miniMap.update(controller.position.x, controller.position.z, controller.yaw);
  }
  
  renderer.render(scene, camera);
}

function start() {
  if (running) return;
  running = true; lastTime = performance.now();
  rafId = requestAnimationFrame(tick);
}

function stop() {
  if (!running) return;
  running = false; if (rafId !== null) cancelAnimationFrame(rafId);
  rafId = null;
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) stop(); else start();
});

start();