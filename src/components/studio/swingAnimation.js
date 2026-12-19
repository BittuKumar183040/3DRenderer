import * as THREE from "three";

/**
 * Pivot-based swing animation for built objects.
 *
 * A plan can list swing animations next to its spins. Each swing names the
 * meshes that belong to one moving part (a swing seat and its chains, a spring
 * rider body), the pivot point it turns around, the axis, the maximum angle,
 * the period and an optional starting phase. Building the plan wraps those
 * meshes in a pivot group, so the parts stay editable while the pivot rocks
 * back and forth on the render loop.
 */

export const SWING_AXES = ["x", "y", "z"];
/** Stop a long frame from skipping a large part of the motion. */
export const MAX_SWING_STEP = 0.05;
export const MAX_SWING_ANGLE = Math.PI / 2;
export const MIN_SWING_PERIOD = 0.2;
export const MAX_SWING_PERIOD = 30;
export const DEFAULT_SWING_ANGLE = 0.5;
export const DEFAULT_SWING_PERIOD = 2.4;

const axisOf = (swing) => (SWING_AXES.includes(swing?.axis) ? swing.axis : "x");
const finiteOr = (value, fallback) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
};
const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

/** Returns a safe swing record, or null when there is no swing. */
export function normalizeSwing(raw) {
  if (!raw || typeof raw !== "object") return null;
  const swing = {
    axis: axisOf(raw),
    angle: clamp(Math.abs(finiteOr(raw.angle, DEFAULT_SWING_ANGLE)), 0, MAX_SWING_ANGLE),
    period: clamp(
      finiteOr(raw.period, DEFAULT_SWING_PERIOD),
      MIN_SWING_PERIOD,
      MAX_SWING_PERIOD
    ),
    phase: clamp(finiteOr(raw.phase, 0), -Math.PI * 2, Math.PI * 2),
  };
  const base = Number(raw.base);
  if (Number.isFinite(base) && base !== 0) swing.base = base;
  return swing;
}

export function getSwing(object) {
  return normalizeSwing(object?.userData?.studioSwing);
}

/** Stores the swing record. Changing axis parks the old axis at its base. */
export function setSwing(object, swing) {
  const normalized = normalizeSwing(swing);
  if (!object || !normalized) return null;
  const previous = getSwing(object);
  if (previous && previous.axis !== normalized.axis) {
    object.rotation[previous.axis] = previous.base ?? 0;
    delete normalized.base;
    const base = object.rotation[normalized.axis];
    if (Number.isFinite(base) && base !== 0) normalized.base = base;
  }
  object.userData = { ...object.userData, studioSwing: normalized };
  return normalized;
}

export function createSwing(object, options = {}) {
  if (!object) return null;
  const axis = SWING_AXES.includes(options.axis) ? options.axis : "x";
  return setSwing(object, {
    axis,
    angle: options.angle ?? DEFAULT_SWING_ANGLE,
    period: options.period ?? DEFAULT_SWING_PERIOD,
    phase: options.phase ?? 0,
    base: object.rotation[axis],
  });
}

function poseSwing(object, swing, seconds) {
  const phase = finiteOr(swing.phase, 0);
  const period = clamp(
    finiteOr(swing.period, DEFAULT_SWING_PERIOD),
    MIN_SWING_PERIOD,
    MAX_SWING_PERIOD
  );
  const angle = clamp(
    Math.abs(finiteOr(swing.angle, DEFAULT_SWING_ANGLE)),
    0,
    MAX_SWING_ANGLE
  );
  const base = finiteOr(swing.base, 0);
  object.rotation[swing.axis] = base + Math.sin(phase + (2 * Math.PI * seconds) / period) * angle;
}

/** Writes the swing pose at `seconds` onto the object. */
export function applySwingAt(object, seconds = 0) {
  const swing = getSwing(object);
  if (!object || !swing) return null;
  const time = Number.isFinite(Number(seconds)) ? Number(seconds) : 0;
  poseSwing(object, swing, time);
  return swing;
}

export function removeSwing(object) {
  const swing = getSwing(object);
  if (!swing || !object?.userData || !("studioSwing" in object.userData)) return false;
  const next = { ...object.userData };
  delete next.studioSwing;
  object.userData = next;
  object.rotation[swing.axis] = swing.base ?? 0;
  return true;
}

/** True when a plan animation entry should be built as a swing pivot. */
export function isSwingAnimation(animation) {
  return animation?.type === "swing";
}

/**
 * Wraps each swing animation's parts in a pivot group under `group`.
 * @param {THREE.Object3D} group root built for the plan
 * @param {Map<string, THREE.Object3D>} meshes plan node id → mesh
 * @param {{id?: string, name?: string, parts?: string[], pivot?: number[],
 *          axis?: string, type?: string, angle?: number, period?: number,
 *          phase?: number}[]} animations
 */
export function addSwingGroups(group, meshes, animations = []) {
  if (!group || !(meshes instanceof Map) || !Array.isArray(animations)) return [];
  const motions = [];

  animations.forEach((animation, index) => {
    if (!isSwingAnimation(animation)) return;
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
    pivot.name = animation.name || `Swing ${index + 1}`;
    pivot.position.set(...(Array.isArray(animation.pivot) ? animation.pivot : [0, 0, 0]));
    group.add(pivot);
    members.forEach((mesh) => {
      pivot.add(mesh);
      mesh.position.sub(pivot.position);
    });

    const axis = axisOf(animation);
    const angle = clamp(
      Math.abs(finiteOr(animation.angle, DEFAULT_SWING_ANGLE)),
      0,
      MAX_SWING_ANGLE
    );
    const period = clamp(
      finiteOr(animation.period, DEFAULT_SWING_PERIOD),
      MIN_SWING_PERIOD,
      MAX_SWING_PERIOD
    );
    const phase = finiteOr(animation.phase, 0);
    const base = finiteOr(animation.base, 0);
    // Show the starting pose right away, so the scene is already posed before
    // the user presses Play and playback does not jump on its first frame.
    pivot.rotation[axis] = base + Math.sin(phase) * angle;
    const record = { axis, angle, period, phase };
    if (base !== 0) record.base = base;
    pivot.userData = {
      ...pivot.userData,
      studioKind: "group",
      studioSwing: record,
    };
    motions.push({
      id: animation.id || pivot.name,
      name: pivot.name,
      axis,
      angle,
      period,
      phase,
      parts: members.length,
    });
  });

  if (motions.length) {
    const existing = Array.isArray(group.userData?.studioMotions)
      ? group.userData.studioMotions
      : [];
    group.userData = {
      ...group.userData,
      studioMotions: [...existing, ...motions],
    };
  }
  return motions;
}

/** Collects every swing pivot under the supplied scene objects. */
export function collectSwingNodes(objects = []) {
  const list = [];
  const roots = Array.isArray(objects) ? objects : [objects];
  roots.forEach((object) => {
    object?.traverse?.((node) => {
      if (node.userData?.studioSwing) list.push(node);
    });
  });
  return list;
}

/** True when any scene object contains at least one swing pivot. */
export function hasSwingMotion(objects = []) {
  return collectSwingNodes(objects).length > 0;
}

/**
 * Advances the shared swing clock and poses every pivot at the new time.
 * Returns the new clock value so the ticker can keep it between frames.
 */
export function advanceSwing(nodes = [], elapsed = 0, delta = 0) {
  const step = Math.min(Math.max(Number(delta) || 0, 0), MAX_SWING_STEP);
  const base = Number.isFinite(Number(elapsed)) ? Number(elapsed) : 0;
  const next = base + step;
  nodes.forEach((node) => {
    const swing = getSwing(node);
    if (!swing) return;
    poseSwing(node, swing, next);
  });
  return next;
}
