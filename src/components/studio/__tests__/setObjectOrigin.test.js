import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { setObjectOrigin } from "../setObjectOrigin";

function scene() {
  const parent = new THREE.Group();
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), new THREE.MeshBasicMaterial());
  mesh.position.set(1, 1, 0);
  parent.add(mesh);
  parent.updateMatrixWorld(true);
  return { parent, mesh };
}

const worldBox = (object) => {
  object.updateWorldMatrix(true, true);
  return new THREE.Box3().setFromObject(object, true);
};

describe("setObjectOrigin", () => {
  it("returns false when the object has no parent", () => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial());
    expect(setObjectOrigin(mesh, "Center", [0, 0, 0])).toBe(false);
    expect(setObjectOrigin(null, "Center", [0, 0, 0])).toBe(false);
  });

  it("returns false for an empty object", () => {
    const parent = new THREE.Group();
    const empty = new THREE.Group();
    parent.add(empty);
    expect(setObjectOrigin(empty, "Center", [0, 0, 0])).toBe(false);
  });

  it("moves the origin to the centre without moving the visible model", () => {
    const { mesh } = scene();
    const before = worldBox(mesh);
    expect(setObjectOrigin(mesh, "Center", [0, 0, 0])).toBe(true);
    const after = worldBox(mesh);
    expect(after.min.toArray()).toEqual(before.min.toArray().map((value) => expect.closeTo(value, 5)));
    expect(after.max.toArray()).toEqual(before.max.toArray().map((value) => expect.closeTo(value, 5)));
    const origin = new THREE.Vector3();
    mesh.getWorldPosition(origin);
    expect(origin.x).toBeCloseTo(1, 5);
    expect(origin.y).toBeCloseTo(1, 5);
    expect(origin.z).toBeCloseTo(0, 5);
  });

  it("moves the origin to the left, right, top and bottom faces", () => {
    const placements = [
      ["Left", (box) => [box.min.x, (box.min.y + box.max.y) / 2, (box.min.z + box.max.z) / 2]],
      ["Right", (box) => [box.max.x, (box.min.y + box.max.y) / 2, (box.min.z + box.max.z) / 2]],
      ["Top", (box) => [(box.min.x + box.max.x) / 2, box.max.y, (box.min.z + box.max.z) / 2]],
      ["Bottom", (box) => [(box.min.x + box.max.x) / 2, box.min.y, (box.min.z + box.max.z) / 2]],
    ];
    placements.forEach(([placement, expected]) => {
      const { mesh } = scene();
      const before = worldBox(mesh);
      const target = expected(before);
      expect(setObjectOrigin(mesh, placement, [0, 0, 0])).toBe(true);
      const origin = new THREE.Vector3();
      mesh.getWorldPosition(origin);
      expect(origin.x).toBeCloseTo(target[0], 5);
      expect(origin.y).toBeCloseTo(target[1], 5);
      expect(origin.z).toBeCloseTo(target[2], 5);
      const after = worldBox(mesh);
      expect(after.min.x).toBeCloseTo(before.min.x, 5);
      expect(after.max.x).toBeCloseTo(before.max.x, 5);
      expect(after.min.y).toBeCloseTo(before.min.y, 5);
      expect(after.max.y).toBeCloseTo(before.max.y, 5);
    });
  });

  it("moves the origin to the 3D cursor without moving the visible model", () => {
    const { mesh } = scene();
    const before = worldBox(mesh);
    expect(setObjectOrigin(mesh, "3D cursor", [5, 0, -2])).toBe(true);
    const origin = new THREE.Vector3();
    mesh.getWorldPosition(origin);
    expect(origin.toArray().map((value) => Number(value.toFixed(5)))).toEqual([5, 0, -2]);
    const after = worldBox(mesh);
    expect(after.min.x).toBeCloseTo(before.min.x, 5);
    expect(after.max.x).toBeCloseTo(before.max.x, 5);
    expect(after.min.y).toBeCloseTo(before.min.y, 5);
    expect(after.max.y).toBeCloseTo(before.max.y, 5);
    expect(after.min.z).toBeCloseTo(before.min.z, 5);
    expect(after.max.z).toBeCloseTo(before.max.z, 5);
  });

  it("keeps the visible model in place for a group with children", () => {
    const parent = new THREE.Group();
    const group = new THREE.Group();
    const a = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial());
    const b = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial());
    b.position.set(2, 0, 0);
    group.add(a, b);
    parent.add(group);
    parent.updateMatrixWorld(true);
    const before = worldBox(group);
    expect(setObjectOrigin(group, "Left", [0, 0, 0])).toBe(true);
    const after = worldBox(group);
    expect(after.min.x).toBeCloseTo(before.min.x, 5);
    expect(after.max.x).toBeCloseTo(before.max.x, 5);
    expect(after.min.y).toBeCloseTo(before.min.y, 5);
    expect(after.max.y).toBeCloseTo(before.max.y, 5);
  });

  it("works when the object sits inside a moved and rotated parent", () => {
    const parent = new THREE.Group();
    parent.position.set(4, 0, 0);
    parent.rotation.y = Math.PI / 2;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), new THREE.MeshBasicMaterial());
    parent.add(mesh);
    parent.updateMatrixWorld(true);
    const before = worldBox(mesh);
    expect(setObjectOrigin(mesh, "3D cursor", [0, 0, 0])).toBe(true);
    const after = worldBox(mesh);
    expect(after.min.x).toBeCloseTo(before.min.x, 5);
    expect(after.max.x).toBeCloseTo(before.max.x, 5);
    expect(after.min.z).toBeCloseTo(before.min.z, 5);
    expect(after.max.z).toBeCloseTo(before.max.z, 5);
  });
});
