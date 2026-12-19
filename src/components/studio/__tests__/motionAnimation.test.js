import { describe, expect, it } from "vitest";
import * as THREE from "three";
import {
  DEFAULT_MOVE_DISTANCE,
  DEFAULT_MOVE_DURATION,
  MAX_MOTION_STEP,
  MAX_MOVE_DURATION,
  MIN_MOVE_DURATION,
  advanceMoves,
  applyMoveAt,
  collectMoveNodes,
  createMoveFromObject,
  getMove,
  hasMoveMotion,
  normalizeMove,
  removeMove,
  sampleMove,
  setMove,
} from "../motionAnimation";

function makeObject(position = [0, 0, 0]) {
  const object = new THREE.Group();
  object.name = "Cube";
  object.position.set(...position);
  return object;
}

const AB = { from: [0, 0, 0], to: [4, 2, 0], duration: 2 };

describe("motionAnimation: records", () => {
  it("returns null when an object has no move record", () => {
    expect(normalizeMove(undefined)).toBeNull();
    expect(normalizeMove(null)).toBeNull();
    expect(normalizeMove("move")).toBeNull();
    expect(getMove(makeObject())).toBeNull();
  });

  it("normalizes points and clamps the duration", () => {
    expect(normalizeMove({ from: [1, "2", 3] })).toEqual({
      from: [1, 2, 3],
      to: [1, 2, 3],
      duration: DEFAULT_MOVE_DURATION,
    });
    expect(normalizeMove({ from: [0, 0, 0], to: [2, 0, 0], duration: 0 }).duration).toBe(
      MIN_MOVE_DURATION
    );
    expect(normalizeMove({ from: [0, 0, 0], to: [2, 0, 0], duration: 999 }).duration).toBe(
      MAX_MOVE_DURATION
    );
    expect(normalizeMove({ from: ["bad", null, 2], to: [1], duration: "fast" })).toEqual({
      from: [0, 0, 2],
      to: [1, 0, 2],
      duration: DEFAULT_MOVE_DURATION,
    });
  });

  it("stores, reads and removes a move without losing other userData", () => {
    const object = makeObject();
    object.userData.studioPrimitive = { kind: "cube" };
    const saved = setMove(object, AB);
    expect(saved).toEqual(AB);
    expect(getMove(object)).toEqual(AB);
    expect(object.userData.studioPrimitive).toEqual({ kind: "cube" });
    expect(setMove(object, null)).toBeNull();

    expect(removeMove(object)).toBe(true);
    expect(getMove(object)).toBeNull();
    expect(object.userData.studioPrimitive).toEqual({ kind: "cube" });
    expect(removeMove(object)).toBe(false);
  });

  it("creates a default loop from the object's current position", () => {
    const object = makeObject([1, 0.5, -2]);
    expect(createMoveFromObject(object)).toEqual({
      from: [1, 0.5, -2],
      to: [1 + DEFAULT_MOVE_DISTANCE, 0.5, -2],
      duration: DEFAULT_MOVE_DURATION,
    });
    expect(createMoveFromObject(object, { distance: 3, duration: 4 })).toEqual({
      from: [1, 0.5, -2],
      to: [4, 0.5, -2],
      duration: 4,
    });
  });
});

describe("motionAnimation: A → B → A sampling", () => {
  it("starts at A, reaches B at half time and returns to A", () => {
    expect(sampleMove(AB, 0)).toEqual([0, 0, 0]);
    expect(sampleMove(AB, 0.5)).toEqual([2, 1, 0]);
    expect(sampleMove(AB, 1)).toEqual([4, 2, 0]);
    expect(sampleMove(AB, 1.5)).toEqual([2, 1, 0]);
    expect(sampleMove(AB, 2)).toEqual([0, 0, 0]);
  });

  it("repeats the loop and handles negative or invalid time", () => {
    expect(sampleMove(AB, 2.5)).toEqual([2, 1, 0]);
    expect(sampleMove(AB, 3)).toEqual([4, 2, 0]);
    expect(sampleMove(AB, -0.5)).toEqual([2, 1, 0]);
    expect(sampleMove(AB, "bad")).toEqual([0, 0, 0]);
    expect(sampleMove(null, 0)).toBeNull();
  });

  it("writes the sampled position onto the object", () => {
    const object = makeObject([9, 9, 9]);
    expect(applyMoveAt(object, 0)).toBeNull();
    setMove(object, AB);
    expect(applyMoveAt(object, 1)).toEqual(AB);
    expect(object.position.toArray()).toEqual([4, 2, 0]);
    applyMoveAt(object, 2);
    expect(object.position.toArray()).toEqual([0, 0, 0]);
  });
});

describe("motionAnimation: scene playback", () => {
  it("collects moved nodes from nested children", () => {
    const group = makeObject();
    const child = makeObject([1, 0, 0]);
    const nested = makeObject();
    nested.userData.studioMove = AB;
    child.add(nested);
    group.add(child);
    const plain = makeObject();
    setMove(child, AB);

    expect(hasMoveMotion([group])).toBe(true);
    expect(collectMoveNodes([group])).toEqual([child, nested]);
    expect(hasMoveMotion([plain])).toBe(false);
    expect(hasMoveMotion([])).toBe(false);
    expect(hasMoveMotion(null)).toBe(false);
  });

  it("advances a shared clock and caps long frames", () => {
    const object = makeObject();
    setMove(object, AB);
    const first = advanceMoves([object], 0, 0.05);
    expect(first).toBeCloseTo(MAX_MOTION_STEP, 6);
    expect(object.position.x).toBeCloseTo(0.2, 6);
    expect(advanceMoves([object], 0, 5)).toBeCloseTo(MAX_MOTION_STEP, 6);
    expect(advanceMoves([object], 1, -2)).toBe(1);
    expect(advanceMoves([object], 1, "bad")).toBe(1);
    expect(advanceMoves([object], "bad", 0.02)).toBeCloseTo(0.02, 6);
  });

  it("moves several objects with separate loops at the same time", () => {
    const a = makeObject();
    const b = makeObject([10, 0, 0]);
    setMove(a, { from: [0, 0, 0], to: [4, 0, 0], duration: 2 });
    setMove(b, { from: [10, 0, 0], to: [10, 4, 0], duration: 2 });
    advanceMoves([a, b], 0, 0.05);
    expect(a.position.toArray()[0]).toBeCloseTo(0.2, 6);
    expect(b.position.toArray()[1]).toBeCloseTo(0.2, 6);
    expect(b.position.toArray()[0]).toBe(10);
  });
});
