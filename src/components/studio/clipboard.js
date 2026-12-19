import * as THREE from "three";
import { clone as cloneSkeleton } from "three/examples/jsm/utils/SkeletonUtils.js";

/**
 * Deep copies for the studio clipboard. A copy has to behave exactly like the
 * object it came from — same dimensions, transform, materials, texture maps,
 * primitive/curve/text settings and animation clips — but editing the copy must
 * never change the original, so every geometry, material and editable
 * `userData` record is duplicated.
 */

/** Records that hold editable values and must not be shared with the original. */
const CLONED_USER_DATA = [
  "studioPrimitive",
  "studioCurve",
  "studioText",
  "studioSpin",
  "studioSwing",
  "studioPulse",
  "studioMotions",
  "studioMove",
];

function cloneUserData(source = {}) {
  const data = { ...source };
  // A new insertion gets its own id, and the mixer is rebuilt below so the copy
  // animates its own skeleton instead of the original one.
  delete data.studioModelId;
  delete data.studioMixer;
  delete data.studioAnimations;
  CLONED_USER_DATA.forEach((key) => {
    if (data[key]) data[key] = JSON.parse(JSON.stringify(data[key]));
  });
  return data;
}

function cloneMaterial(material) {
  if (!material) return material;
  const copy = material.clone();
  // Textures stay shared: they are read-only GPU resources, so the copy keeps
  // the exact same map without paying for a second upload.
  copy.needsUpdate = true;
  return copy;
}

/**
 * Returns an independent copy of `object`, placed exactly where the original
 * is in the world (position, rotation and scale preserved).
 */
export function cloneSceneObject(object) {
  if (!object) return null;
  object.updateWorldMatrix(true, false);

  const clone = cloneSkeleton(object);
  const position = new THREE.Vector3();
  const quaternion = new THREE.Quaternion();
  const scale = new THREE.Vector3();
  object.matrixWorld.decompose(position, quaternion, scale);
  clone.position.copy(position);
  clone.quaternion.copy(quaternion);
  clone.scale.copy(scale);

  const animations = object.userData?.studioAnimations;

  clone.traverse((node) => {
    node.userData = cloneUserData(node.userData);
    if (!node.isMesh) return;
    if (node.geometry) node.geometry = node.geometry.clone();
    if (Array.isArray(node.material)) {
      node.material = node.material.map(cloneMaterial);
    } else if (node.material) {
      node.material = cloneMaterial(node.material);
    }
  });

  if (animations?.length) {
    clone.userData = {
      ...clone.userData,
      studioAnimations: animations,
      studioMixer: new THREE.AnimationMixer(clone),
    };
  }

  return clone;
}

/** Copies every object in the list, skipping anything that cannot be cloned. */
export function cloneSceneObjects(objects) {
  return (objects || []).filter(Boolean).map(cloneSceneObject).filter(Boolean);
}

/**
 * Wraps several pasted objects in one group at the world origin, so their
 * relative layout is preserved and they arrive as a single scene entry.
 */
export function groupCopies(copies) {
  if (copies.length === 1) return copies[0];
  const group = new THREE.Group();
  group.name = "Pasted objects";
  copies.forEach((copy) => group.add(copy));
  group.userData = { ...group.userData, studioKind: "group" };
  return group;
}
