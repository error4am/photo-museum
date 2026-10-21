/**
 * Small helpers for releasing GPU resources.
 *
 * Only call `disposeMaterial` / `disposeObject` on resources that are not
 * shared with other meshes — otherwise you will blank out live materials.
 */

export function disposeTexture(texture) {
  if (texture && texture.isTexture) texture.dispose();
}

export function disposeMaterial(material) {
  if (!material) return;
  const materials = Array.isArray(material) ? material : [material];

  for (const entry of materials) {
    for (const key of Object.keys(entry)) {
      const value = entry[key];
      if (value && value.isTexture) value.dispose();
    }
    entry.dispose();
  }
}

export function disposeObject(object) {
  if (!object) return;
  object.traverse((child) => {
    if (child.geometry) child.geometry.dispose();
    if (child.material) disposeMaterial(child.material);
  });
}