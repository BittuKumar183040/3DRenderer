import { getSpin } from "./spinAnimation";
import { getSwing } from "./swingAnimation";
import { getPulse } from "./pulseAnimation";

/**
 * Lists the spin, swing and pulse animations that touch `object`: the ones on
 * the object itself, the ones on its parts, and the ones on its parent pivots
 * (so selecting a mesh inside a moving pivot still shows that pivot's motion).
 */
export function collectSceneAnimations(object) {
  if (!object) return [];
  const nodes = [];
  const seen = new Set();
  const add = (node) => {
    if (node && !seen.has(node)) {
      seen.add(node);
      nodes.push(node);
    }
  };
  object.traverse?.((node) => add(node));
  for (let parent = object.parent; parent; parent = parent.parent) add(parent);

  const spins = [];
  const swings = [];
  const pulses = [];
  nodes.forEach((node) => {
    const spin = getSpin(node);
    if (spin) spins.push({ kind: "spin", node, value: spin });
    const swing = getSwing(node);
    if (swing) swings.push({ kind: "swing", node, value: swing });
    const pulse = getPulse(node);
    if (pulse) pulses.push({ kind: "pulse", node, value: pulse });
  });
  return [...spins, ...swings, ...pulses];
}
