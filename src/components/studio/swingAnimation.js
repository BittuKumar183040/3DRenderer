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
    // Show the starting pose right away, so the scene is already posed before
    // the user presses Play and playback does not jump on its first frame.
    pivot.rotation[axis] = Math.sin(phase) * angle;
    pivot.userData = {
      ...pivot.userData,
      studioKind: "group",
      studioSwing: { axis, angle, period, phase },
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
    const swing = node?.userData?.studioSwing;
    if (!swing) return;
    const axis = axisOf(swing);
    const angle = clamp(
      Math.abs(finiteOr(swing.angle, DEFAULT_SWING_ANGLE)),
      0,
      MAX_SWING_ANGLE
    );
    const period = clamp(
      finiteOr(swing.period, DEFAULT_SWING_PERIOD),
      MIN_SWING_PERIOD,
      MAX_SWING_PERIOD
    );
    const phase = finiteOr(swing.phase, 0);
    node.rotation[axis] = Math.sin(phase + (2 * Math.PI * next) / period) * angle;
  });
  return next;
}
