import { describe, expect, it } from "vitest";
import * as THREE from "three";
import {
  MODEL_FORMATS,
  MODEL_ACCEPT,
  MODEL_LABEL,
  MODEL_TARGET_SIZE,
  formatOf,
  isSupportedModel,
  loadModel,
  normalizeModel,
  releaseModel,
} from "../loadModel";

describe("loadModel: format helpers", () => {
  it("lists every supported model format", () => {
    expect(MODEL_FORMATS).toEqual(["glb", "gltf", "fbx", "obj", "stl", "ply", "svg"]);
    expect(MODEL_ACCEPT).toBe(".glb,.gltf,.fbx,.obj,.stl,.ply,.svg");
    expect(MODEL_LABEL).toContain("GLB");
    expect(MODEL_LABEL).toContain("SVG");
    expect(MODEL_TARGET_SIZE).toBe(3.6);
  });

  it("reads the extension in lower case", () => {
    expect(formatOf("model.glb")).toBe("glb");
    expect(formatOf("MODEL.GLB")).toBe("glb");
    expect(formatOf("archive.part.obj")).toBe("obj");
    expect(formatOf("no-extension")).toBe("");
    expect(formatOf("")).toBe("");
    expect(formatOf(undefined)).toBe("");
  });

  it("accepts only supported extensions", () => {
    MODEL_FORMATS.forEach((format) => {
      expect(isSupportedModel(`file.${format}`)).toBe(true);
      expect(isSupportedModel(`file.${format.toUpperCase()}`)).toBe(true);
    });
    expect(isSupportedModel("file.txt")).toBe(false);
    expect(isSupportedModel("glb")).toBe(false);
    expect(isSupportedModel("")).toBe(false);
  });
});

describe("loadModel: normalizeModel", () => {
  it("scales the longest edge to the target size", () => {
    const group = new THREE.Group();
    group.add(new THREE.Mesh(new THREE.BoxGeometry(2, 4, 1), new THREE.MeshBasicMaterial()));
    normalizeModel(group);
    const size = new THREE.Box3().setFromObject(group).getSize(new THREE.Vector3());
    expect(Math.max(size.x, size.y, size.z)).toBeCloseTo(MODEL_TARGET_SIZE, 5);
    expect(size.y).toBeCloseTo(MODEL_TARGET_SIZE, 5);
    expect(group.scale.x).toBeCloseTo(MODEL_TARGET_SIZE / 4, 5);
  });

  it("centres in X/Z and rests on y=0", () => {
    const group = new THREE.Group();
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), new THREE.MeshBasicMaterial());
    mesh.position.set(10, 20, -5);
    group.add(mesh);
    normalizeModel(group);
    const box = new THREE.Box3().setFromObject(group);
    expect(box.min.y).toBeCloseTo(0, 5);
    expect((box.min.x + box.max.x) / 2).toBeCloseTo(0, 5);
    expect((box.min.z + box.max.z) / 2).toBeCloseTo(0, 5);
  });

  it("resets the previous transform before measuring", () => {
    const group = new THREE.Group();
    group.add(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial()));
    group.position.set(50, 50, 50);
    group.rotation.set(1, 1, 1);
    group.scale.setScalar(10);
    normalizeModel(group);
    expect(group.rotation.toArray().slice(0, 3)).toEqual([0, 0, 0]);
    const size = new THREE.Box3().setFromObject(group).getSize(new THREE.Vector3());
    expect(size.x).toBeCloseTo(MODEL_TARGET_SIZE, 5);
  });

  it("handles an empty group without dividing by zero", () => {
    const group = new THREE.Group();
    expect(() => normalizeModel(group)).not.toThrow();
    expect(Number.isFinite(group.scale.x)).toBe(true);
  });
});

describe("loadModel: loadModel and releaseModel", () => {
  it("rejects an unsupported format and does not cache the failure", async () => {
    await expect(loadModel("blob:test-xyz", "xyz")).rejects.toThrow(".xyz files are not supported");
    await expect(loadModel("blob:test-xyz", "xyz")).rejects.toThrow(".xyz files are not supported");
  });

  it("releaseModel can be called for a missing entry", () => {
    expect(() => releaseModel("blob:missing", "glb")).not.toThrow();
  });
});
