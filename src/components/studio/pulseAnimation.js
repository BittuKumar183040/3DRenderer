/**
 * Scale pulse animation for studio objects.
 *
 * An object stores one optional `studioPulse` record in its userData:
 *   { amount, period, phase, base: [x, y, z] }
 * Playback scales the object around its base scale with a sine wave, so it
 * grows and shrinks in a loop. The record lives on the object, so copies keep
 * their own pulse.
 */

export const DEFAULT_PULSE_AMOUNT = 0.15;
export const MAX_PULSE_AMOUNT = 1;
export const DEFAULT_PULSE_PERIOD = 1.6;
export const MIN_PULSE_PERIOD = 0.2;
export const MAX_PULSE_PERIOD = 30;
/** Stop a long frame from skipping a large part of the pulse. */
export const MAX_PULSE_STEP = 0.05;

const finiteOr = (value, fallback) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
};
const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

function pointOf(value, fallback = [1, 1, 1]) {
  const source = Array.isArray(value) ? value : fallback;
  return [0, 1, 2].map((index) => {
    const number = Number(source[index]);
    return Number.isFinite(number) ? number : fallback[index] ?? 1;
  });
}

/** Returns a safe pulse record, or null when there is no pulse. */
export function normalizePulse(raw) {
  if (!raw || typeof raw !== "object") return null;
  return {
    amount: clamp(finiteOr(raw.amount, DEFAULT_PULSE_AMOUNT), 0, MAX_PULSE_AMOUNT),
    period: clamp(
      finiteOr(raw.period, DEFAULT_PULSE_PERIOD),
      MIN_PULSE_PERIOD,
      MAX_PULSE_PERIOD
    ),
    phase: clamp(finiteOr(raw.phase, 0), -Math.PI * 2, Math.PI * 2),
    base: pointOf(raw.base),
  };
}

export function getPulse(object) {
  return normalizePulse(object?.userData?.studioPulse);
}

export function setPulse(object, pulse) {
  const normalized = normalizePulse(pulse);
  if (!object || !normalized) return null;
  if (!Array.isArray(pulse.base)) {
    const previous = getPulse(object);
    normalized.base = previous
      ? previous.base
      : [object.scale.x, object.scale.y, object.scale.z];
  }
  object.userData = { ...object.userData, studioPulse: normalized };
  return normalized;
}

export function createPulse(object, options = {}) {
  if (!object) return null;
  return setPulse(object, {
    amount: options.amount ?? DEFAULT_PULSE_AMOUNT,
    period: options.period ?? DEFAULT_PULSE_PERIOD,
    phase: options.phase ?? 0,
    base: [object.scale.x, object.scale.y, object.scale.z],
  });
}

function posePulse(object, pulse, seconds) {
  const time = Number.isFinite(Number(seconds)) ? Number(seconds) : 0;
  const factor =
    1 + Math.sin(pulse.phase + (2 * Math.PI * time) / pulse.period) * pulse.amount;
  object.scale.set(
    pulse.base[0] * factor,
    pulse.base[1] * factor,
    pulse.base[2] * factor
  );
}

/** Writes the pulse scale at `seconds` onto the object. */
export function applyPulseAt(object, seconds = 0) {
  const pulse = getPulse(object);
  if (!object || !pulse) return null;
  posePulse(object, pulse, seconds);
  return pulse;
}

export function removePulse(object) {
  const pulse = getPulse(object);
  if (!pulse || !object?.userData || !("studioPulse" in object.userData)) return false;
  const next = { ...object.userData };
  delete next.studioPulse;
  object.userData = next;
  object.scale.set(pulse.base[0], pulse.base[1], pulse.base[2]);
  return true;
}

/** Collects every object under the supplied roots that has a pulse. */
export function collectPulseNodes(objects = []) {
  const list = [];
  const roots = Array.isArray(objects) ? objects : [objects];
  roots.forEach((root) => {
    root?.traverse?.((node) => {
      if (node.userData?.studioPulse) list.push(node);
    });
  });
  return list;
}

export function hasPulseMotion(objects = []) {
  return collectPulseNodes(objects).length > 0;
}

/**
 * Adds a frame step to the shared clock and poses every pulse node.
 * Returns the new clock value so the ticker can keep it between frames.
 */
export function advancePulses(nodes = [], elapsed = 0, delta = 0) {
  const step = Math.min(Math.max(Number(delta) || 0, 0), MAX_PULSE_STEP);
  const base = Number.isFinite(Number(elapsed)) ? Number(elapsed) : 0;
  const next = base + step;
  nodes.forEach((node) => {
    const pulse = getPulse(node);
    if (!pulse) return;
    posePulse(node, pulse, next);
  });
  return next;
}
