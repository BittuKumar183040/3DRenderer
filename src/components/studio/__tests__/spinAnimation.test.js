import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { createPrimitive } from "../primitives";
import {
  advanceSpin,
  addSpinGroups,
  collectSpinNodes,
  createSpin,
  getSpin,
  hasSpinMotion,
  MAX_SPIN_SPEED,
  MAX_SPIN_STEP,
  normalizeSpin,
  removeSpin,
  setSpin,
} from "../spinAnimation";

function makeMesh(name, position = [0, 0, 0]) {
  const mesh = createPrimitive("cube", { width: 0.4, height: 0.4, depth: 0.4 });
  mesh.name = name;
  mesh.position.set(...position);
  return mesh;
}

function makeScene() {
  const group = new THREE.Group();
  group.name = "Machine";
  const a = makeMesh("Blade A", [1, 2, 0]);
  const b = makeMesh("Blade B", [0, 2, 1]);
  const body = makeMesh("Body", [0, 0, 0]);
  group.add(a, b, body);
  const meshes = new Map([
    ["a", a],
    ["b", b],
    ["body", body],
  ]);
  return { group, a, b, body, meshes };
}

describe("spinAnimation: addSpinGroups", () => {
  it("does nothing when there are no animations", () => {
    const { group, meshes } = makeScene();
    expect(addSpinGroups(group, meshes, [])).toEqual([]);
    expect(addSpinGroups(group, meshes, undefined)).toEqual([]);
    expect(addSpinGroups(group, meshes, null)).toEqual([]);
    expect(group.children).toHaveLength(3);
    expect(group.userData.studioMotions).toBeUndefined();
  });

  it("wraps the parts in a pivot at the hub and keeps their offset", () => {
    const { group, a, b, body, meshes } = makeScene();
    const motions = addSpinGroups(group, meshes, [
      {
        id: "main-rotor",
        name: "Main rotor",
        parts: ["a", "b"],
        pivot: [0, 2, 0],
        axis: "y",
        speed: 3,
      },
    ]);

    expect(motions).toEqual([
      { id: "main-rotor", name: "Main rotor", axis: "y", speed: 3, parts: 2 },
    ]);
    const pivot = group.children.find((child) => child.name === "Main rotor");
    expect(pivot).toBeInstanceOf(THREE.Group);
    expect(pivot.position.toArray()).toEqual([0, 2, 0]);
    expect(pivot.children).toEqual([a, b]);
    expect(a.parent).toBe(pivot);
    expect(pivot.children[2]).toBeUndefined();
    expect(body.parent).toBe(group);
    expect(a.position.toArray()).toEqual([1, 0, 0]);
    expect(b.position.toArray()).toEqual([0, 0, 1]);
    expect(pivot.userData.studioSpin).toEqual({ axis: "y", speed: 3 });
    expect(pivot.userData.studioKind).toBe("group");
    expect(group.userData.studioMotions).toHaveLength(1);
  });

  it("supports several pivots and ignores missing or nested parts", () => {
    const { group, a, b, body, meshes } = makeScene();
    const nested = makeMesh("Nested", [0, 0, 0]);
    a.add(nested);
    meshes.set("nested", nested);

    const motions = addSpinGroups(group, meshes, [
      { name: "Main", parts: ["a", "ghost", "body"], pivot: [0, 2, 0], axis: "y", speed: 3 },
      { name: "Tail", parts: ["b", "nested"], pivot: [0, 2, 0], axis: "x", speed: 7.5 },
      { name: "Empty", parts: ["ghost"] },
    ]);

    expect(motions.map((motion) => motion.name)).toEqual(["Main", "Tail"]);
    expect(motions[0].parts).toBe(2);
    expect(motions[1].parts).toBe(1);
    expect(nested.parent).toBe(a);
    expect(group.userData.studioMotions).toHaveLength(2);
  });

  it("falls back to safe axis, speed, name and pivot defaults", () => {
    const { group, a, meshes } = makeScene();
    const motions = addSpinGroups(group, meshes, [
      { parts: ["a"], axis: "diagonal", speed: "fast" },
    ]);
    const pivot = group.children.find((child) => child.name === "Motion 1");
    expect(pivot.position.toArray()).toEqual([0, 0, 0]);
    expect(pivot.userData.studioSpin).toEqual({ axis: "y", speed: 1 });
    expect(motions[0]).toMatchObject({ id: "Motion 1", name: "Motion 1", axis: "y", speed: 1 });
  });
});

describe("spinAnimation: advanceSpin", () => {
  it("turns a pivot around its own axis and accumulates the angle", () => {
    const { group, a, meshes } = makeScene();
    addSpinGroups(group, meshes, [
      { id: "main", name: "Main", parts: ["a"], pivot: [0, 2, 0], axis: "y", speed: 3 },
    ]);
    const [pivot] = collectSpinNodes([group]);

    expect(advanceSpin([pivot], 0.5)).toBe(1);
    expect(pivot.rotation.y).toBeCloseTo(0.15, 6);
    advanceSpin([pivot], 0.5);
    expect(pivot.rotation.y).toBeCloseTo(0.3, 6);
    expect(pivot.rotation.x).toBe(0);
    expect(pivot.rotation.z).toBe(0);
  });

  it("turns the tail rotor around X and keeps the radius to the hub", () => {
    const { group, a, meshes } = makeScene();
    addSpinGroups(group, meshes, [
      { id: "tail", name: "Tail", parts: ["a"], pivot: [0, 2, 0], axis: "x", speed: 7.5 },
    ]);
    const [pivot] = collectSpinNodes([group]);
    advanceSpin([pivot], 0.05);
    expect(pivot.rotation.x).toBeCloseTo(0.375, 6);

    // The mesh starts 1 unit in front of the hub; it stays 1 unit away.
    const world = new THREE.Vector3();
    a.getWorldPosition(world);
    expect(world.distanceTo(new THREE.Vector3(0, 2, 0))).toBeCloseTo(1, 6);
  });

  it("calculates the new position of a point on the main rotor", () => {
    const { group, a, meshes } = makeScene();
    addSpinGroups(group, meshes, [
      { id: "main", name: "Main", parts: ["a"], pivot: [0, 2, 0], axis: "y", speed: 1 },
    ]);
    const [pivot] = collectSpinNodes([group]);
    // 32 frames of the maximum step = 1.6 radians.
    for (let frame = 0; frame < 32; frame += 1) advanceSpin([pivot], 0.05);
    expect(pivot.rotation.y).toBeCloseTo(1.6, 6);
    const world = new THREE.Vector3();
    a.getWorldPosition(world);
    expect(world.x).toBeCloseTo(Math.cos(1.6), 5);
    expect(world.y).toBeCloseTo(2, 6);
    expect(world.z).toBeCloseTo(-Math.sin(1.6), 5);
  });

  it("caps a long frame and ignores zero, negative or invalid deltas", () => {
    const { group, a, meshes } = makeScene();
    addSpinGroups(group, meshes, [
      { id: "main", name: "Main", parts: ["a"], pivot: [0, 2, 0], axis: "y", speed: 2 },
    ]);
    const [pivot] = collectSpinNodes([group]);

    expect(advanceSpin([pivot], 5)).toBe(1);
    expect(pivot.rotation.y).toBeCloseTo(2 * MAX_SPIN_STEP, 6);
    const after = pivot.rotation.y;
    expect(advanceSpin([pivot], 0)).toBe(0);
    expect(advanceSpin([pivot], -1)).toBe(0);
    expect(advanceSpin([pivot], "bad")).toBe(0);
    expect(pivot.rotation.y).toBe(after);
  });

  it("skips nodes without spin data", () => {
    const empty = new THREE.Group();
    expect(advanceSpin([empty, null], 0.05)).toBe(0);
    expect(empty.rotation.y).toBe(0);
  });
});

describe("spinAnimation: scene helpers", () => {
  it("collects nested pivots from several roots", () => {
    const first = makeScene();
    const second = makeScene();
    addSpinGroups(first.group, first.meshes, [
      { id: "main", name: "Main", parts: ["a"], pivot: [0, 2, 0], axis: "y", speed: 3 },
      { id: "tail", name: "Tail", parts: ["b"], pivot: [0, 2, 0], axis: "x", speed: 7.5 },
    ]);
    addSpinGroups(second.group, second.meshes, [
      { id: "other", name: "Other", parts: ["body"], pivot: [0, 0, 0], axis: "z", speed: 1 },
    ]);
    const nodes = collectSpinNodes([first.group, null, second.group]);
    expect(nodes).toHaveLength(3);
    expect(nodes.map((node) => node.name)).toEqual(["Main", "Tail", "Other"]);
  });

  it("reports whether a scene has any spin motion", () => {
    const scene = makeScene();
    expect(hasSpinMotion([scene.group])).toBe(false);
    addSpinGroups(scene.group, scene.meshes, [
      { name: "Main", parts: ["a"], axis: "y", speed: 1 },
    ]);
    expect(hasSpinMotion([scene.group])).toBe(true);
    expect(hasSpinMotion([])).toBe(false);
    expect(hasSpinMotion(null)).toBe(false);
  });
});

describe("spinAnimation: inspector editing", () => {
  it("normalizes spin records and clamps extreme speeds", () => {
    expect(normalizeSpin(null)).toBeNull();
    expect(normalizeSpin({ axis: "diagonal", speed: "fast" })).toEqual({
      axis: "y",
      speed: 1,
    });
    expect(normalizeSpin({ axis: "z", speed: 999 })).toEqual({
      axis: "z",
      speed: MAX_SPIN_SPEED,
    });
    expect(normalizeSpin({ axis: "x", speed: -4, base: 0.5 })).toEqual({
      axis: "x",
      speed: -4,
      base: 0.5,
    });
  });

  it("adds a spin to an object, changes its axis and removes it back to base", () => {
    const mesh = makeMesh("Rotor");
    mesh.rotation.y = 0.3;
    expect(getSpin(mesh)).toBeNull();
    expect(removeSpin(mesh)).toBe(false);

    const created = createSpin(mesh);
    expect(created).toEqual({ axis: "y", speed: 1, base: 0.3 });
    advanceSpin([mesh], 0.05);
    expect(mesh.rotation.y).toBeCloseTo(0.3 + 0.05, 6);

    const changed = setSpin(mesh, { ...getSpin(mesh), axis: "x", speed: 2 });
    expect(changed).toEqual({ axis: "x", speed: 2 });
    expect(mesh.rotation.y).toBeCloseTo(0.3, 6);
    advanceSpin([mesh], 0.05);
    expect(mesh.rotation.x).toBeCloseTo(0.1, 6);

    expect(removeSpin(mesh)).toBe(true);
    expect(mesh.userData.studioSpin).toBeUndefined();
    expect(mesh.rotation.x).toBe(0);
    expect(mesh.rotation.y).toBeCloseTo(0.3, 6);
    expect(setSpin(mesh, null)).toBeNull();
  });
});
