import * as THREE from 'three';

export function createLighting(scene) {
  // 1. Soft ambient glow (Sky is warm white, Ground is warm walnut bounce)
  // Lowered intensity to prevent washing out the room colors
  const hemiLight = new THREE.HemisphereLight(0xfff4eb, 0x302820, 0.4);
  scene.add(hemiLight);

  // 2. Main directional light (Warm 2700K-3000K sunlight)
  // Reduced intensity to avoid blown-out highlights
  const dirLight = new THREE.DirectionalLight(0xffecd5, 0.8);
  dirLight.position.set(-10, 15, 10);
  dirLight.castShadow = true;
  
  // Premium soft shadow settings
  dirLight.shadow.mapSize.width = 2048;
  dirLight.shadow.mapSize.height = 2048;
  dirLight.shadow.camera.near = 1;
  dirLight.shadow.camera.far = 50;
  dirLight.shadow.camera.left = -25;
  dirLight.shadow.camera.right = 25;
  dirLight.shadow.camera.top = 25;
  dirLight.shadow.camera.bottom = -25;
  dirLight.shadow.bias = -0.0005;
  dirLight.shadow.normalBias = 0.02;

  scene.add(dirLight);
}