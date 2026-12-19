import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { cloneSceneObject, cloneSceneObjects, groupCopies } from "../clipboard";
import { createPrimitive } from "../primitives";

describe("clipboard: cloneSceneObject", () => {
  it("returns null for a missing object", () => {
    expect(cloneSceneObject(null)).toBeNull();
  });

  it("makes an independent copy of geometry, material and userData", () => {
    const original = createPrimitive("cube", { width: 2, height: 2, depth: 2 });
    original.position.set(1, 2, 3);
    original.rotation.set(0.2, 0.4, 0.6);
    original.scale.set(2, 2, 2);
    original.updateMatrixWorld(true);

    const copy = cloneSceneObject(original);
    expect(copy).not.toBe(original);
    expect(copy.name).toBe(original.name);
    expect(copy.geometry).not.toBe(original.geometry);
    expect(copy.material).not.toBe(original.material);
    expect(copy.material.color.getHex()).toBe(original.material.color.getHex());
    expect(copy.position.toArray()).toEqual([1, 2, 3]);
    expect(copy.rotation.x).toBeCloseTo(0.2, 6);
    expect(copy.scale.toArray()).toEqual([2, 2, 2]);

    copy.userData.studioPrimitive.params.width = 99;
    expect(original.userData.studioPrimitive.params.width).toBe(2);
    copy.material.color.set("#ff0000");
    expect(original.material.color.getHex()).not.toBe(0xff0000);
  });

  it("keeps the world position of a child object", () => {
    const parent = new THREE.Group();
    parent.position.set(5, 0, 0);
    const child = createPrimitive("sphere");
    child.position.set(1, 0, 0);
    parent.add(child);
    parent.updateMatrixWorld(true);

    const copy = cloneSceneObject(child);
    expect(copy.position.x).toBeCloseTo(6, 6);
  });

  it("clones nested children and their materials", () => {
    const group = new THREE.Group();
    const a = createPrimitive("cube");
    const b = createPrimitive("sphere");
    group.add(a, b);
    const copy = cloneSceneObject(group);
    expect(copy.children).toHaveLength(2);
    expect(copy.children[0]).not.toBe(a);
    expect(copy.children[0].geometry).not.toBe(a.geometry);
    expect(copy.children[1].material).not.toBe(b.material);
  });

  it("clones an array of materials", () => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), [
      new THREE.MeshStandardMaterial({ color: "#ff0000" }),
      new THREE.MeshStandardMaterial({ color: "#00ff00" }),
    ]);
    const copy = cloneSceneObject(mesh);
    expect(Array.isArray(copy.material)).toBe(true);
    expect(copy.material).toHaveLength(2);
    expect(copy.material[0]).not.toBe(mesh.material[0]);
    expect(copy.material[1]).not.toBe(mesh.material[1]);
  });

  it("removes the model id and rebuilds animation state", () => {
    const mesh = createPrimitive("cube");
    mesh.userData.studioModelId = "model-1";
    mesh.userData.studioMixer = { old: true };
    mesh.userData.studioAnimations = [new THREE.AnimationClip("spin", 1, [])];
    const copy = cloneSceneObject(mesh);
    expect(copy.userData.studioModelId).toBeUndefined();
    expect(copy.userData.studioMixer).toBeInstanceOf(THREE.AnimationMixer);
    expect(copy.userData.studioAnimations).toHaveLength(1);
    expect(copy.userData.studioAnimations).toBe(mesh.userData.studioAnimations);
  });

  it("does not add animation state when the original has none", () => {
    const copy = cloneSceneObject(createPrimitive("cube"));
    expect(copy.userData.studioMixer).toBeUndefined();
    expect(copy.userData.studioAnimations).toBeUndefined();
  });

  it("deep-copies move loops so a copy moves on its own", () => {
    const source = createPrimitive("cube");
    source.userData.studioMove = { from: [1, 0, 2], to: [3, 0, 2], duration: 2 };

    const copy = cloneSceneObject(source);
    expect(copy.userData.studioMove).toEqual(source.userData.studioMove);
    expect(copy.userData.studioMove).not.toBe(source.userData.studioMove);
    copy.userData.studioMove.to[0] = 99;
    expect(source.userData.studioMove.to[0]).toBe(3);
  });

  it("deep-copies spin motion data so a copy spins on its own", () => {
    const group = new THREE.Group();
    const pivot = new THREE.Group();
    pivot.name = "Main rotor";
    pivot.userData.studioSpin = { axis: "y", speed: 3 };
    group.add(pivot);
    group.userData.studioMotions = [{ id: "main-rotor", name: "Main rotor" }];

    const copy = cloneSceneObject(group);
    const copyPivot = copy.children[0];
    expect(copyPivot.name).toBe("Main rotor");
    expect(copyPivot.userData.studioSpin).toEqual({ axis: "y", speed: 3 });
    expect(copyPivot.userData.studioSpin).not.toBe(pivot.userData.studioSpin);
    expect(copy.userData.studioMotions).toEqual(group.userData.studioMotions);
    expect(copy.userData.studioMotions).not.toBe(group.userData.studioMotions);
    copyPivot.userData.studioSpin.speed = 9;
    expect(pivot.userData.studioSpin.speed).toBe(3);
  });

  it("deep-copies swing motion data so a copy rocks on its own", () => {
    const group = new THREE.Group();
    const pivot = new THREE.Group();
    pivot.name = "Swing 1";
    pivot.userData.studioSwing = { axis: "x", angle: 0.42, period: 2.8, phase: 0 };
    group.add(pivot);
    group.userData.studioMotions = [{ id: "swing-1", name: "Swing 1" }];

    const copy = cloneSceneObject(group);
    const copyPivot = copy.children[0];
    expect(copyPivot.userData.studioSwing).toEqual(pivot.userData.studioSwing);
    expect(copyPivot.userData.studioSwing).not.toBe(pivot.userData.studioSwing);
    copyPivot.userData.studioSwing.angle = 1.2;
    expect(pivot.userData.studioSwing.angle).toBe(0.42);
    expect(copy.userData.studioMotions).not.toBe(group.userData.studioMotions);
  });

  it("deep-copies pulse data so a copy pulses on its own", () => {
    const source = createPrimitive("cube");
    source.userData.studioPulse = {
      amount: 0.2,
      period: 1.6,
      phase: 0,
      base: [1, 1, 1],
    };

    const copy = cloneSceneObject(source);
    expect(copy.userData.studioPulse).toEqual(source.userData.studioPulse);
    expect(copy.userData.studioPulse).not.toBe(source.userData.studioPulse);
    expect(copy.userData.studioPulse.base).not.toBe(source.userData.studioPulse.base);
    copy.userData.studioPulse.amount = 0.8;
    expect(source.userData.studioPulse.amount).toBe(0.2);
  });
});

describe("clipboard: cloneSceneObjects", () => {
  it("clones every valid object and skips empty entries", () => {
    const a = createPrimitive("cube");
    const b = createPrimitive("sphere");
    const copies = cloneSceneObjects([a, null, undefined, b]);
    expect(copies).toHaveLength(2);
    expect(copies[0]).not.toBe(a);
    expect(copies[1]).not.toBe(b);
  });

  it("returns an empty list for missing input", () => {
    expect(cloneSceneObjects(null)).toEqual([]);
    expect(cloneSceneObjects(undefined)).toEqual([]);
  });
});

describe("clipboard: groupCopies", () => {
  it("returns a single copy unchanged", () => {
    const copy = createPrimitive("cube");
    expect(groupCopies([copy])).toBe(copy);
  });

  it("wraps several copies in one named group", () => {
    const a = createPrimitive("cube");
    const b = createPrimitive("sphere");
    const group = groupCopies([a, b]);
    expect(group.isGroup).toBe(true);
    expect(group.name).toBe("Pasted objects");
    expect(group.userData.studioKind).toBe("group");
    expect(group.children).toEqual([a, b]);
  });
});
