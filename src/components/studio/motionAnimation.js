/**
 * User-made position loops for studio objects.
 *
 * An object stores one optional `studioMove` record in its userData:
 *   { from: [x, y, z], to: [x, y, z], duration: seconds }
 * Playback moves the object from A to B and back to A over `duration` seconds,
 * then repeats. The record lives on the object, so copies keep their own loop.
 */

export const DEFAULT_MOVE_DISTANCE = 2;
export const DEFAULT_MOVE_DURATION = 2;
export const MIN_MOVE_DURATION = 0.2;
export const MAX_MOVE_DURATION = 20;
/** Stop a long frame from skipping a large part of the loop. */
export const MAX_MOTION_STEP = 0.05;

function pointOf(value, fallback = [0, 0, 0]) {
  const source = Array.isArray(value) ? value : fallback;
  return [0, 1, 2].map((index) => {
    const number = Number(source[index]);
    return Number.isFinite(number) ? number : fallback[index] ?? 0;
  });
}

function durationOf(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return DEFAULT_MOVE_DURATION;
  return Math.min(Math.max(number, MIN_MOVE_DURATION), MAX_MOVE_DURATION);
}

/** Returns a safe `{ from, to, duration }` copy, or null when there is no move. */
export function normalizeMove(raw) {
  if (!raw || typeof raw !== "object") return null;
  const from = pointOf(raw.from);
  return {
    from,
    to: pointOf(raw.to, from),
    duration: durationOf(raw.duration),
  };
}

export function getMove(object) {
  return normalizeMove(object?.userData?.studioMove);
}

export function setMove(object, move) {
  const normalized = normalizeMove(move);
  if (!object || !normalized) return null;
  object.userData = { ...object.userData, studioMove: normalized };
  return normalized;
}

export function removeMove(object) {
  if (!object?.userData || !("studioMove" in object.userData)) return false;
  const { studioMove, ...rest } = object.userData;
  object.userData = rest;
  return true;
}

/** Starts at the object's current position and moves `distance` along X. */
export function createMoveFromObject(object, options = {}) {
  const position = object?.position;
  const from = position ? [position.x, position.y, position.z] : [0, 0, 0];
  const distance = Number.isFinite(Number(options.distance))
    ? Number(options.distance)
    : DEFAULT_MOVE_DISTANCE;
  return {
    from,
    to: [from[0] + distance, from[1], from[2]],
    duration: durationOf(options.duration),
  };
}

/**
 * Position at `seconds` in the loop. The loop is a triangle wave:
 * 0 → A, half → B, full → A, then it repeats.
 */
export function sampleMove(move, seconds) {
  const safe = normalizeMove(move);
  if (!safe) return null;
  const raw = Number(seconds);
  const time = Number.isFinite(raw) ? raw : 0;
  const phase = ((time / safe.duration) % 1 + 1) % 1;
  const amount = phase < 0.5 ? phase * 2 : 2 - phase * 2;
  return [0, 1, 2].map(
    (index) => safe.from[index] + (safe.to[index] - safe.from[index]) * amount
  );
}

/** Writes the loop position at `seconds` onto the object. */
export function applyMoveAt(object, seconds) {
  const move = getMove(object);
  if (!object || !move) return null;
  const point = sampleMove(move, seconds);
  object.position.set(point[0], point[1], point[2]);
  return move;
}

/** Collects every object under the supplied roots that has a move loop. */
export function collectMoveNodes(objects = []) {
  const list = [];
  const roots = Array.isArray(objects) ? objects : [objects];
  roots.forEach((root) => {
    root?.traverse?.((node) => {
      if (node.userData?.studioMove) list.push(node);
    });
  });
  return list;
}

export function hasMoveMotion(objects = []) {
  return collectMoveNodes(objects).length > 0;
}

/**
 * Adds a frame step to the shared clock and places every node on its loop.
 * Returns the new clock value so the ticker can keep it between frames.
 */
export function advanceMoves(nodes = [], elapsed = 0, delta = 0) {
  const step = Math.min(Math.max(Number(delta) || 0, 0), MAX_MOTION_STEP);
  const base = Number.isFinite(Number(elapsed)) ? Number(elapsed) : 0;
  const next = base + step;
  nodes.forEach((node) => applyMoveAt(node, next));
  return next;
}
