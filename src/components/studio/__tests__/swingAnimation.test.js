import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { createPrimitive } from "../primitives";
import {
  MAX_SWING_STEP,
  addSwingGroups,
  advanceSwing,
  applySwingAt,
  collectSwingNodes,
  createSwing,
  getSwing,
  hasSwingMotion,
  isSwingAnimation,
  normalizeSwing,
  removeSwing,
  setSwing,
} from "../swingAnimation";

function makeMesh(name, position = [0, 0, 0]) {
  const mesh = createPrimitive("cube", { width: 0.4, height: 0.4, depth: 0.4 });
  mesh.name = name;
  mesh.position.set(...position);
  return mesh;
}

function makeScene() {
  const group = new THREE.Group();
  group.name = "Park";
  const seat = makeMesh("Seat", [1, 2, 0]);
  const chain = makeMesh("Chain", [0, 2, 1]);
  const frame = makeMesh("Frame", [0, 0, 0]);
  group.add(seat, chain, frame);
  const meshes = new Map([
    ["seat", seat],
    ["chain", chain],
    ["frame", frame],
  ]);
  return { group, seat, chain, frame, meshes };
}

const run = (nodes, elapsed, seconds) => {
  let clock = elapsed;
  let left = seconds;
  while (left > 1e-9) {
    const step = Math.min(left, MAX_SWING_STEP);
    clock = advanceSwing(nodes, clock, step);
    left -= step;
  }
  return clock;
};

const swing = (extra = {}) => ({
  id: "swing-1",
  name: "Swing 1",
  type: "swing",
  parts: ["seat", "chain"],
  pivot: [0, 2, 0],
  axis: "x",
  angle: 0.5,
  period: 2,
  phase: 0,
  ...extra,
});

describe("swingAnimation: addSwingGroups", () => {
  it("ignores missing input, spin entries and empty part lists", () => {
    const { group, meshes } = makeScene();
    expect(addSwingGroups(group, meshes, [])).toEqual([]);
    expect(addSwingGroups(group, meshes, undefined)).toEqual([]);
    expect(addSwingGroups(group, meshes, null)).toEqual([]);
    expect(addSwingGroups(null, meshes, [swing()])).toEqual([]);
    expect(addSwingGroups(group, null, [swing()])).toEqual([]);
    expect(addSwingGroups(group, meshes, [{ id: "spin", parts: ["seat"], pivot: [0, 2, 0], axis: "y", speed: 2 }])).toEqual([]);
    expect(addSwingGroups(group, meshes, [swing({ parts: ["ghost"] })])).toEqual([]);
    expect(group.children).toHaveLength(3);
    expect(group.userData.studioMotions).toBeUndefined();
    expect(isSwingAnimation({ type: "swing" })).toBe(true);
    expect(isSwingAnimation({ type: "spin" })).toBe(false);
    expect(isSwingAnimation(null)).toBe(false);
  });

  it("wraps the parts in a pivot, keeps their offset and records the motion", () => {
    const { group, seat, chain, frame, meshes } = makeScene();
    const motions = addSwingGroups(group, meshes, [swing()]);

    expect(motions).toEqual([
      {
        id: "swing-1",
        name: "Swing 1",
        axis: "x",
        angle: 0.5,
        period: 2,
        phase: 0,
        parts: 2,
      },
    ]);
    const pivot = group.children.find((child) => child.name === "Swing 1");
    expect(pivot).toBeInstanceOf(THREE.Group);
    expect(pivot.position.toArray()).toEqual([0, 2, 0]);
    expect(pivot.children).toEqual([seat, chain]);
    expect(seat.parent).toBe(pivot);
    expect(frame.parent).toBe(group);
    expect(seat.position.toArray()).toEqual([1, 0, 0]);
    expect(chain.position.toArray()).toEqual([0, 0, 1]);
    expect(pivot.rotation.x).toBe(0);
    expect(pivot.userData.studioSwing).toEqual({ axis: "x", angle: 0.5, period: 2, phase: 0 });
    expect(pivot.userData.studioKind).toBe("group");
    expect(group.userData.studioMotions).toHaveLength(1);
  });

  it("starts each pivot in its phase pose and merges with existing motions", () => {
    const { group, seat, chain, frame, meshes } = makeScene();
    group.userData.studioMotions = [{ id: "roundabout", name: "Roundabout" }];
    const motions = addSwingGroups(group, meshes, [
      swing({ id: "swing-2", name: "Swing 2", phase: Math.PI / 2, angle: 0.4 }),
      swing({ id: "swing-3", name: "Swing 3", parts: ["frame"], phase: Math.PI, angle: 0.4 }),
    ]);

    expect(motions).toHaveLength(2);
    expect(group.userData.studioMotions.map((motion) => motion.name)).toEqual([
      "Roundabout",
      "Swing 2",
      "Swing 3",
    ]);
    const second = group.children.find((child) => child.name === "Swing 2");
    const third = group.children.find((child) => child.name === "Swing 3");
    expect(second.rotation.x).toBeCloseTo(0.4, 6);
    expect(third.rotation.x).toBeCloseTo(0, 6);
    expect(second.children).toEqual([seat, chain]);
    expect(third.children).toEqual([frame]);
    expect(frame.parent).toBe(third);
  });

  it("skips nested and duplicate parts and falls back to safe values", () => {
    const { group, chain, meshes } = makeScene();
    const nested = makeMesh("Nested", [0, 0, 0]);
    chain.add(nested);
    meshes.set("nested", nested);

    const motions = addSwingGroups(group, meshes, [
      swing({
        parts: ["seat", "seat", "ghost", "chain", "nested", "frame"],
        axis: "diagonal",
        angle: 99,
        period: -3,
        name: "",
        id: "",
      }),
    ]);

    expect(motions).toHaveLength(1);
    expect(motions[0]).toMatchObject({
      name: "Swing 1",
      axis: "x",
      angle: Math.PI / 2,
      period: 0.2,
      phase: 0,
      parts: 3,
    });
    expect(motions[0].id).toBe("Swing 1");
    expect(nested.parent).toBe(chain);
  });
});

describe("swingAnimation: advanceSwing", () => {
  it("rocks a pivot through its sine period on the chosen axis", () => {
    const { group, chain, meshes } = makeScene();
    addSwingGroups(group, meshes, [swing({ period: 2, angle: 0.5 })]);
    const [pivot] = collectSwingNodes([group]);
    // The chain starts 1 metre in front of the hub and stays that far away.
    const radius = () => chain.position.length();

    let clock = run([pivot], 0, 0.5);
    expect(clock).toBeCloseTo(0.5, 6);
    expect(pivot.rotation.x).toBeCloseTo(0.5, 6);
    expect(pivot.rotation.y).toBe(0);
    expect(pivot.rotation.z).toBe(0);
    expect(radius()).toBeCloseTo(1, 6);
    const world = chain.getWorldPosition(new THREE.Vector3());
    expect(world.y).toBeCloseTo(2 - Math.sin(0.5), 5);
    expect(world.z).toBeCloseTo(Math.cos(0.5), 5);

    clock = run([pivot], clock, 0.5);
    expect(pivot.rotation.x).toBeCloseTo(0, 6);
    clock = run([pivot], clock, 0.5);
    expect(pivot.rotation.x).toBeCloseTo(-0.5, 6);
    clock = run([pivot], clock, 0.5);
    expect(pivot.rotation.x).toBeCloseTo(0, 5);
  });

  it("applies per-pivot phase, period and axis", () => {
    const { group, chain, meshes } = makeScene();
    addSwingGroups(group, meshes, [
      swing({ id: "a", name: "A", parts: ["seat"], axis: "z", angle: 0.3, period: 4, phase: Math.PI / 2 }),
      swing({ id: "b", name: "B", parts: ["chain"], axis: "x", angle: 0.2, period: 2, phase: Math.PI }),
    ]);
    const [a, b] = collectSwingNodes([group]);

    expect(run([a, b], 0, 1)).toBeCloseTo(1, 6);
    expect(a.rotation.z).toBeCloseTo(0, 6);
    expect(a.rotation.x).toBe(0);
    expect(b.rotation.x).toBeCloseTo(0, 6);

    run([a, b], 1, 0.5);
    expect(a.rotation.z).toBeCloseTo(Math.sin(Math.PI / 2 + (2 * Math.PI * 1.5) / 4) * 0.3, 6);
    expect(b.rotation.x).toBeCloseTo(Math.sin(Math.PI + (2 * Math.PI * 1.5) / 2) * 0.2, 6);
    expect(chain.position.length()).toBeGreaterThan(0);
  });

  it("caps a long frame and ignores zero, negative or invalid deltas", () => {
    const { group, meshes } = makeScene();
    addSwingGroups(group, meshes, [swing()]);
    const [pivot] = collectSwingNodes([group]);

    const clock = advanceSwing([pivot], 0, 5);
    expect(clock).toBeCloseTo(MAX_SWING_STEP, 6);
    expect(pivot.rotation.x).toBeCloseTo(
      Math.sin((2 * Math.PI * MAX_SWING_STEP) / 2) * 0.5,
      6
    );
    const after = pivot.rotation.x;
    expect(advanceSwing([pivot], clock, 0)).toBeCloseTo(clock, 6);
    expect(advanceSwing([pivot], clock, -1)).toBeCloseTo(clock, 6);
    expect(advanceSwing([pivot], clock, "bad")).toBeCloseTo(clock, 6);
    expect(pivot.rotation.x).toBe(after);
  });

  it("skips nodes without swing data and handles clocks without data", () => {
    const empty = new THREE.Group();
    expect(advanceSwing([empty, null], 0.5, 0.05)).toBeCloseTo(0.55, 6);
    expect(empty.rotation.x).toBe(0);
    expect(advanceSwing([], "bad", 0.05)).toBeCloseTo(0.05, 6);
  });
});

describe("swingAnimation: scene helpers", () => {
  it("collects nested swing pivots from several roots", () => {
    const first = makeScene();
    const second = makeScene();
    addSwingGroups(first.group, first.meshes, [
      swing({ id: "a", name: "A", parts: ["seat"] }),
      swing({ id: "b", name: "B", parts: ["chain"], axis: "z" }),
    ]);
    addSwingGroups(second.group, second.meshes, [
      swing({ id: "c", name: "C", parts: ["frame"], axis: "y" }),
    ]);
    const nodes = collectSwingNodes([first.group, null, second.group]);
    expect(nodes).toHaveLength(3);
    expect(nodes.map((node) => node.name)).toEqual(["A", "B", "C"]);
    expect(collectSwingNodes(null)).toEqual([]);
    expect(hasSwingMotion([first.group])).toBe(true);
    expect(hasSwingMotion([])).toBe(false);
    expect(hasSwingMotion(null)).toBe(false);
  });

  it("reports false when only spins exist", () => {
    const { group, meshes } = makeScene();
    addSwingGroups(group, meshes, [
      { id: "spin", parts: ["seat"], pivot: [0, 0, 0], axis: "y", speed: 2 },
    ]);
    expect(hasSwingMotion([group])).toBe(false);
  });
});

describe("swingAnimation: inspector editing", () => {
  it("normalizes swing records safely", () => {
    expect(normalizeSwing(null)).toBeNull();
    expect(normalizeSwing({ axis: "diagonal", angle: 9, period: 0, phase: 99 })).toEqual({
      axis: "x",
      angle: Math.PI / 2,
      period: 0.2,
      phase: Math.PI * 2,
    });
    expect(normalizeSwing({ axis: "z", angle: -0.2, period: 2, phase: 1, base: 0.4 })).toEqual({
      axis: "z",
      angle: 0.2,
      period: 2,
      phase: 1,
      base: 0.4,
    });
  });

  it("adds a swing to an object, previews its phase and removes it back to base", () => {
    const mesh = makeMesh("Seat");
    mesh.rotation.x = 0.25;
    expect(getSwing(mesh)).toBeNull();
    expect(removeSwing(mesh)).toBe(false);

    const created = createSwing(mesh);
    expect(created).toEqual({
      axis: "x",
      angle: 0.5,
      period: 2.4,
      phase: 0,
      base: 0.25,
    });
    applySwingAt(mesh, 0);
    expect(mesh.rotation.x).toBeCloseTo(0.25, 6);

    const edited = setSwing(mesh, { ...getSwing(mesh), angle: 0.4, phase: Math.PI / 2 });
    applySwingAt(mesh, 0);
    expect(edited.angle).toBe(0.4);
    expect(mesh.rotation.x).toBeCloseTo(0.65, 6);
    expect(applySwingAt(makeMesh("Plain"), 0)).toBeNull();

    const turned = setSwing(mesh, { ...getSwing(mesh), axis: "z" });
    expect(turned.axis).toBe("z");
    expect(turned.base).toBeUndefined();
    expect(mesh.rotation.x).toBeCloseTo(0.25, 6);

    expect(removeSwing(mesh)).toBe(true);
    expect(mesh.userData.studioSwing).toBeUndefined();
    expect(mesh.rotation.z).toBe(0);
    expect(setSwing(mesh, null)).toBeNull();
  });
});
