import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { createPrimitive } from "../primitives";
import {
  MAX_PULSE_AMOUNT,
  MAX_PULSE_STEP,
  advancePulses,
  applyPulseAt,
  collectPulseNodes,
  createPulse,
  getPulse,
  hasPulseMotion,
  normalizePulse,
  removePulse,
  setPulse,
} from "../pulseAnimation";

function makeCube(name = "Cube", position = [0, 0, 0]) {
  const mesh = createPrimitive("cube", { width: 1, height: 1, depth: 1 });
  mesh.name = name;
  mesh.position.set(...position);
  return mesh;
}

describe("pulseAnimation: records", () => {
  it("normalizes missing, invalid and extreme values", () => {
    expect(normalizePulse(null)).toBeNull();
    expect(normalizePulse("bad")).toBeNull();
    expect(normalizePulse({})).toEqual({
      amount: 0.15,
      period: 1.6,
      phase: 0,
      base: [1, 1, 1],
    });
    expect(
      normalizePulse({ amount: 9, period: -2, phase: 99, base: [2, "bad", 3] })
    ).toEqual({
      amount: MAX_PULSE_AMOUNT,
      period: 0.2,
      phase: Math.PI * 2,
      base: [2, 1, 3],
    });
  });

  it("creates a pulse from the current scale and keeps that base while editing", () => {
    const cube = makeCube();
    cube.scale.set(2, 3, 4);
    const pulse = createPulse(cube);
    expect(pulse).toEqual({
      amount: 0.15,
      period: 1.6,
      phase: 0,
      base: [2, 3, 4],
    });
    expect(getPulse(cube)).toEqual(pulse);

    const edited = setPulse(cube, { ...pulse, amount: 0.4 });
    expect(edited.base).toEqual([2, 3, 4]);
    expect(getPulse(cube).amount).toBe(0.4);

    // A record without a base keeps the stored base, not the mid-pulse scale.
    cube.scale.set(9, 9, 9);
    setPulse(cube, { amount: 0.2, period: 2, phase: 0 });
    expect(getPulse(cube).base).toEqual([2, 3, 4]);
  });

  it("removes a pulse and returns the object to its base scale", () => {
    const cube = makeCube();
    cube.scale.set(2, 2, 2);
    expect(removePulse(cube)).toBe(false);
    createPulse(cube);
    applyPulseAt(cube, 0.4);
    expect(cube.scale.x).not.toBe(2);
    expect(removePulse(cube)).toBe(true);
    expect(cube.userData.studioPulse).toBeUndefined();
    expect(cube.scale.toArray()).toEqual([2, 2, 2]);
    expect(removePulse(cube)).toBe(false);
  });
});

describe("pulseAnimation: playback", () => {
  it("scales around the base with a sine wave at the chosen period and phase", () => {
    const cube = makeCube();
    cube.scale.set(2, 2, 2);
    createPulse(cube, { amount: 0.25, period: 2, phase: 0 });

    applyPulseAt(cube, 0.5);
    expect(cube.scale.x).toBeCloseTo(2 * 1.25, 6);
    expect(cube.scale.y).toBeCloseTo(2 * 1.25, 6);
    expect(cube.scale.z).toBeCloseTo(2 * 1.25, 6);

    applyPulseAt(cube, 1.5);
    expect(cube.scale.x).toBeCloseTo(2 * 0.75, 6);

    applyPulseAt(cube, 2);
    expect(cube.scale.x).toBeCloseTo(2, 6);
    expect(applyPulseAt(makeCube(), 0)).toBeNull();
  });

  it("advances a shared clock, caps long frames and skips nodes without data", () => {
    const cube = makeCube();
    createPulse(cube, { amount: 0.2, period: 2, phase: 0 });
    const [node] = collectPulseNodes([cube]);
    expect(node).toBe(cube);

    const clock = advancePulses([node], 0, 5);
    expect(clock).toBeCloseTo(MAX_PULSE_STEP, 6);
    expect(node.scale.x).toBeCloseTo(
      1 + Math.sin((2 * Math.PI * MAX_PULSE_STEP) / 2) * 0.2,
      6
    );
    const after = node.scale.x;
    expect(advancePulses([node], clock, 0)).toBeCloseTo(clock, 6);
    expect(advancePulses([node], clock, -1)).toBeCloseTo(clock, 6);
    expect(advancePulses([node], clock, "bad")).toBeCloseTo(clock, 6);
    expect(node.scale.x).toBe(after);

    const plain = new THREE.Group();
    expect(advancePulses([plain, null], 0.5, 0.05)).toBeCloseTo(0.55, 6);
    expect(advancePulses([], "bad", 0.05)).toBeCloseTo(0.05, 6);
  });

  it("collects nested pulse nodes from several roots", () => {
    const first = new THREE.Group();
    const inner = new THREE.Group();
    const cube = makeCube("Inner cube");
    createPulse(cube);
    inner.add(cube);
    first.add(inner);
    const second = makeCube("Other");
    createPulse(second);

    const nodes = collectPulseNodes([first, null, second]);
    expect(nodes).toHaveLength(2);
    expect(hasPulseMotion([first])).toBe(true);
    expect(hasPulseMotion([])).toBe(false);
    expect(hasPulseMotion(null)).toBe(false);
    expect(collectPulseNodes(null)).toEqual([]);
  });
});
