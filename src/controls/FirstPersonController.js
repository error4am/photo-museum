import * as THREE from 'three';

const _euler = new THREE.Euler(0, 0, 0, 'YXZ');
const MAX_MOVEMENT = 120;
const PITCH_LIMIT = Math.PI / 2 - 0.05;

export class FirstPersonController {
  constructor(camera, domElement, colliders = [], options = {}) {
    this.camera = camera;
    this.dom = domElement;
    this.colliders = colliders;

    this.eyeHeight = options.eyeHeight ?? 1.65;
    this.radius = options.radius ?? 0.32;
    this.walkSpeed = options.walkSpeed ?? 2.6;
    this.runSpeed = options.runSpeed ?? 4.6;
    this.lookSensitivity = options.lookSensitivity ?? 0.0022;

    const start = options.position
      ? options.position.clone()
      : camera.position.clone();
    start.y = this.eyeHeight;
    this.position = start;

    this.yaw = options.yaw ?? 0;
    this.pitch = options.pitch ?? 0;

    this.velocity = new THREE.Vector3();
    this.keys = new Set();

    this.enabled = false;
    this.isLocked = false;
    this.onLockChange = null;

    this._onMouseMove = this._onMouseMove.bind(this);
    this._onPointerLockChange = this._onPointerLockChange.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);
    this._onBlur = this._onBlur.bind(this);

    document.addEventListener('mousemove', this._onMouseMove);
    document.addEventListener('pointerlockchange', this._onPointerLockChange);
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', this._onBlur);

    this._applyToCamera();
  }

  /* ------------------------------- public API ------------------------------ */

  lock() {
    if (document.pointerLockElement === this.dom) return;
    const result = this.dom.requestPointerLock?.();
    if (result && typeof result.catch === 'function') {
      result.catch(() => {
        /* Escape cooldown or user gesture required — safe to ignore. */
      });
    }
  }

  unlock() {
    if (document.pointerLockElement) document.exitPointerLock();
  }

  update(dt) {
    if (!this.enabled) return;

    const keys = this.keys;
    let forward = 0;
    let strafe = 0;

    if (keys.has('KeyW') || keys.has('ArrowUp')) forward += 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) forward -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) strafe += 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) strafe -= 1;

    const running = keys.has('ShiftLeft') || keys.has('ShiftRight');
    const speed = running ? this.runSpeed : this.walkSpeed;

    const sin = Math.sin(this.yaw);
    const cos = Math.cos(this.yaw);

    // forward = (-sin, 0, -cos), right = (cos, 0, -sin)
    let vx = -sin * forward + cos * strafe;
    let vz = -cos * forward - sin * strafe;

    const len = Math.hypot(vx, vz);
    if (len > 1e-5) {
      vx = (vx / len) * speed;
      vz = (vz / len) * speed;
    } else {
      vx = 0;
      vz = 0;
    }

    // Exponential smoothing — smooth start/stop without feeling floaty.
    const smooth = 1 - Math.exp(-16 * dt);
    this.velocity.x += (vx - this.velocity.x) * smooth;
    this.velocity.z += (vz - this.velocity.z) * smooth;

    if (Math.abs(this.velocity.x) < 1e-3) this.velocity.x = 0;
    if (Math.abs(this.velocity.z) < 1e-3) this.velocity.z = 0;

    this._move(this.velocity.x * dt, this.velocity.z * dt);
    this._applyToCamera();
  }

  dispose() {
    document.removeEventListener('mousemove', this._onMouseMove);
    document.removeEventListener('pointerlockchange', this._onPointerLockChange);
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('blur', this._onBlur);
  }

  /* -------------------------------- internals ------------------------------ */

  _applyToCamera() {
    this.camera.position.set(this.position.x, this.eyeHeight, this.position.z);
    _euler.set(this.pitch, this.yaw, 0, 'YXZ');
    this.camera.quaternion.setFromEuler(_euler);
  }

  _blocked(x, z) {
    const r = this.radius;
    for (let i = 0; i < this.colliders.length; i++) {
      const box = this.colliders[i];
      if (
        x > box.minX - r &&
        x < box.maxX + r &&
        z > box.minZ - r &&
        z < box.maxZ + r
      ) {
        return true;
      }
    }
    return false;
  }

  _move(dx, dz) {
    const p = this.position;

    if (dx !== 0) {
      const nx = p.x + dx;
      if (!this._blocked(nx, p.z)) p.x = nx;
      else this.velocity.x = 0;
    }

    if (dz !== 0) {
      const nz = p.z + dz;
      if (!this._blocked(p.x, nz)) p.z = nz;
      else this.velocity.z = 0;
    }
  }

  _onMouseMove(event) {
    if (!this.enabled || !this.isLocked) return;

    const dx = Math.max(-MAX_MOVEMENT, Math.min(MAX_MOVEMENT, event.movementX || 0));
    const dy = Math.max(-MAX_MOVEMENT, Math.min(MAX_MOVEMENT, event.movementY || 0));

    this.yaw -= dx * this.lookSensitivity;
    this.pitch -= dy * this.lookSensitivity;
    this.pitch = Math.max(-PITCH_LIMIT, Math.min(PITCH_LIMIT, this.pitch));

    this._applyToCamera();
  }

  _onPointerLockChange() {
    const locked = document.pointerLockElement === this.dom;
    if (locked === this.isLocked) return;

    this.isLocked = locked;
    this.enabled = locked;

    if (!locked) {
      this.keys.clear();
      this.velocity.set(0, 0, 0);
    }

    if (typeof this.onLockChange === 'function') this.onLockChange(locked);
  }

  _onKeyDown(event) {
    const tag = event.target && event.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || event.target?.isContentEditable) {
      return;
    }
    this.keys.add(event.code);
  }

  _onKeyUp(event) {
    this.keys.delete(event.code);
  }

  _onBlur() {
    this.keys.clear();
    this.velocity.set(0, 0, 0);
  }
}