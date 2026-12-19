import * as THREE from "three";

/**
 * Pivot-based spin animation for built objects.
 *
 * A plan can list spin animations, where each animation names the meshes that
 * belong to one rotor (or any other spinning part), the hub point it turns
 * around, the axis and the speed. Building the plan wraps those meshes in a
 * small pivot group, so the parts keep their editable geometry, names and
 * materials while the pivot turns on the render loop.
 */

export const SPIN_AXES = ["x", "y", "z"];
/** Stop a long frame (tab switch, breakpoint) from jumping the rotor. */
export const MAX_SPIN_STEP = 0.05;

export const DEFAULT_SPIN_SPEED = 1;
export const MAX_SPIN_SPEED = 30;

const axisOf = (spin) => (SPIN_AXES.includes(spin?.axis) ? spin.axis : "y");
const finiteOr = (value, fallback) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
};
const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

/** Returns a safe `{ axis, speed }` copy, or null when there is no spin. */
export function normalizeSpin(raw) {
  if (!raw || typeof raw !== "object") return null;
  const axis = axisOf(raw);
  const speed = clamp(
    finiteOr(raw.speed, DEFAULT_SPIN_SPEED),
    -MAX_SPIN_SPEED,
    MAX_SPIN_SPEED
  );
  const spin = { axis, speed };
  const base = Number(raw.base);
  if (Number.isFinite(base) && base !== 0) spin.base = base;
  return spin;
}

export function getSpin(object) {
  return normalizeSpin(object?.userData?.studioSpin);
}

/** Stores the spin record. Changing axis parks the old axis at its base. */
export function setSpin(object, spin) {
  const normalized = normalizeSpin(spin);
  if (!object || !normalized) return null;
  const previous = getSpin(object);
  if (previous && previous.axis !== normalized.axis) {
    object.rotation[previous.axis] = previous.base ?? 0;
    delete normalized.base;
    const base = object.rotation[normalized.axis];
    if (Number.isFinite(base) && base !== 0) normalized.base = base;
  }
  object.userData = { ...object.userData, studioSpin: normalized };
  return normalized;
}

export function createSpin(object, options = {}) {
  if (!object) return null;
  const axis = SPIN_AXES.includes(options.axis) ? options.axis : "y";
  return setSpin(object, {
    axis,
    speed: options.speed ?? DEFAULT_SPIN_SPEED,
    base: object.rotation[axis],
  });
}

export function removeSpin(object) {
  const spin = getSpin(object);
  if (!spin || !object?.userData || !("studioSpin" in object.userData)) return false;
  const next = { ...object.userData };
  delete next.studioSpin;
  object.userData = next;
  object.rotation[spin.axis] = spin.base ?? 0;
  return true;
}

/**
 * Wraps each animation's parts in a pivot group under `group`.
 * @param {THREE.Object3D} group root built for the plan
 * @param {Map<string, THREE.Object3D>} meshes plan node id → mesh
 * @param {{id?: string, name?: string, parts?: string[], pivot?: number[],
 *          axis?: string, speed?: number}[]} animations
 */
export function addSpinGroups(group, meshes, animations = []) {
  if (!group || !(meshes instanceof Map) || !Array.isArray(animations)) return [];
  const motions = [];

  animations.forEach((animation, index) => {
    // Swing animations are built by swingAnimation.js, not as constant spins.
    if (!animation || animation.type === "swing") return;
    const parts = Array.isArray(animation.parts) ? animation.parts : [];
    const members = [];
    parts.forEach((id) => {
      const mesh = meshes.get(id);
      // Only top-level meshes can move under a pivot without changing the
      // local frame they were positioned in.
      if (!mesh || mesh.parent !== group || members.includes(mesh)) return;
      members.push(mesh);
    });
    if (!members.length) return;

    const pivot = new THREE.Group();
    pivot.name = animation.name || `Motion ${index + 1}`;
    pivot.position.set(...(Array.isArray(animation.pivot) ? animation.pivot : [0, 0, 0]));
    group.add(pivot);
    members.forEach((mesh) => {
      pivot.add(mesh);
      mesh.position.sub(pivot.position);
    });

    const axis = axisOf(animation);
    const speed = clamp(
      finiteOr(animation.speed, DEFAULT_SPIN_SPEED),
      -MAX_SPIN_SPEED,
      MAX_SPIN_SPEED
    );
    pivot.userData = {
      ...pivot.userData,
      studioKind: "group",
      studioSpin: { axis, speed },
    };
    motions.push({
      id: animation.id || pivot.name,
      name: pivot.name,
      axis,
      speed,
      parts: members.length,
    });
  });

  if (motions.length) {
    group.userData = { ...group.userData, studioMotions: motions };
  }
  return motions;
}

/** Collects every spin pivot under the supplied scene objects. */
export function collectSpinNodes(objects = []) {
  const list = [];
  const roots = Array.isArray(objects) ? objects : [objects];
  roots.forEach((object) => {
    object?.traverse?.((node) => {
      if (node.userData?.studioSpin) list.push(node);
    });
  });
  return list;
}

/** True when any scene object contains at least one spin pivot. */
export function hasSpinMotion(objects = []) {
  return collectSpinNodes(objects).length > 0;
}

/**
 * Advances each pivot around its own axis. Returns how many pivots moved.
 */
export function advanceSpin(nodes = [], delta = 0) {
  const step = Math.min(Math.max(Number(delta) || 0, 0), MAX_SPIN_STEP);
  if (!step) return 0;
  let moved = 0;
  nodes.forEach((node) => {
    const spin = node?.userData?.studioSpin;
    if (!spin) return;
    const axis = axisOf(spin);
    const speed = Number(spin.speed) || 0;
    node.rotation[axis] += speed * step;
    moved += 1;
  });
  return moved;
}
