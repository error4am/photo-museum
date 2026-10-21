import * as THREE from 'three';

export class PhotoManager {
  constructor(frames, options = {}) {
    this.frames = frames;
    this.maxAnisotropy = options.maxAnisotropy ?? 1;
    this.onChange = options.onChange ?? (() => {});
  }

  /* -------------------------------- queries -------------------------------- */

  get filledCount() {
    let n = 0;
    for (const frame of this.frames) if (frame.hasPhoto) n += 1;
    return n;
  }

  nextEmptyFrame() {
    return this.frames.find((frame) => !frame.hasPhoto) ?? null;
  }

  /* --------------------------------- loading -------------------------------- */

  _loadFile(file) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type || !file.type.startsWith('image/')) {
        reject(new Error(`Not an image: ${file?.name ?? 'unknown'}`));
        return;
      }

      const url = URL.createObjectURL(file);
      const image = new Image();

      image.onload = () => {
        const width = image.naturalWidth || image.width;
        const height = image.naturalHeight || image.height;

        if (!width || !height) {
          URL.revokeObjectURL(url);
          reject(new Error('Image has no intrinsic dimensions'));
          return;
        }

        const texture = new THREE.Texture(image);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = this.maxAnisotropy;
        texture.minFilter = THREE.LinearMipmapLinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.generateMipmaps = true;
        texture.needsUpdate = true;

        resolve({
          texture,
          url,
          width,
          height,
          name: file.name || 'Untitled',
          caption: '',
          date: ''
        });
      };

      image.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error(`Could not decode ${file.name || 'image'}`));
      };

      image.src = url;
    });
  }

  _disposePhoto(photo) {
    if (!photo) return;
    if (photo.texture) photo.texture.dispose();
    if (photo.url) URL.revokeObjectURL(photo.url);
  }

  _notify() {
    this.onChange(this.filledCount, this.frames.length);
  }

  /* ------------------------------- operations ------------------------------- */

  async addFiles(fileList, preferredFrame = null) {
    const files = Array.from(fileList || []);
    const result = { added: 0, skipped: 0, errors: [] };

    let preferred = preferredFrame && !preferredFrame.hasPhoto ? preferredFrame : null;

    for (const file of files) {
      const slot = preferred ?? this.nextEmptyFrame();
      if (preferred) preferred = null;

      if (!slot) {
        result.skipped += 1;
        continue;
      }

      try {
        const photo = await this._loadFile(file);
        slot.setPhoto(photo);
        result.added += 1;
        this._notify();
      } catch (error) {
        result.errors.push({ file: file?.name ?? 'unknown', error });
        console.warn('[museum] image load failed:', file?.name, error);
      }
    }

    return result;
  }

  async replaceInFrame(frame, file) {
    const photo = await this._loadFile(file);
    const previous = frame.photo;

    frame.setPhoto(photo);
    if (previous) this._disposePhoto(previous);

    this._notify();
    return photo;
  }

  clearFrame(frame) {
    const previous = frame.photo;
    frame.clearPhoto();
    if (previous) this._disposePhoto(previous);
    this._notify();
  }

  clearAll() {
    for (const frame of this.frames) {
      const previous = frame.photo;
      frame.clearPhoto();
      if (previous) this._disposePhoto(previous);
    }
    this._notify();
  }
}