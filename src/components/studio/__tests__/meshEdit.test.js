import { describe, expect, it } from "vitest";
import * as THREE from "three";
import {
  collectMeshes,
  extrudeGeometry,
  smoothMesh,
  subdivideMesh,
  mirrorMesh,
  dropToGround,
  duplicateObject,
  booleanMeshes,
  BOOLEAN_LABELS,
} from "../meshEdit";

const box = (size = 1, position = [0, 0, 0]) => {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(size, size, size),
    new THREE.MeshStandardMaterial()
  );
  mesh.position.set(...position);
  mesh.updateMatrixWorld(true);
  return mesh;
};

describe("meshEdit: collectMeshes", () => {
  it("collects real meshes and skips helpers", () => {
    const root = new THREE.Group();
    const a = box();
    const b = box();
    const helper = box();
    helper.userData.studioHelper = true;
    const light = new THREE.PointLight();
    root.add(a, b, helper, light);
    expect(collectMeshes(root)).toEqual([a, b]);
  });

  it("returns an empty list for missing or empty objects", () => {
    expect(collectMeshes(null)).toEqual([]);
    expect(collectMeshes(new THREE.Group())).toEqual([]);
  });
});

describe("meshEdit: extrudeGeometry", () => {
  it("pushes vertices along their normals", () => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshStandardMaterial());
    const before = mesh.geometry.attributes.position.getZ(0);
    const version = mesh.geometry.attributes.position.version;
    extrudeGeometry(mesh, 0.5);
    const after = mesh.geometry.attributes.position.getZ(0);
    expect(after - before).toBeCloseTo(0.5, 5);
    expect(mesh.geometry.attributes.position.version).toBeGreaterThan(version);
  });

  it("grows a closed box on every side", () => {
    const mesh = box(1);
    mesh.geometry.computeBoundingBox();
    const before = mesh.geometry.boundingBox.getSize(new THREE.Vector3());
    extrudeGeometry(mesh, 0.3);
    mesh.geometry.computeBoundingBox();
    const after = mesh.geometry.boundingBox.getSize(new THREE.Vector3());
    expect(after.x).toBeGreaterThan(before.x);
    expect(after.y).toBeGreaterThan(before.y);
    expect(after.z).toBeGreaterThan(before.z);
  });

  it("ignores zero, non-numeric amounts and missing geometry", () => {
    const mesh = box(1);
    const position = mesh.geometry.attributes.position;
    const before = position.getX(0);
    expect(extrudeGeometry(mesh, 0)).toBe(mesh);
    expect(extrudeGeometry(mesh, "abc")).toBe(mesh);
    expect(position.getX(0)).toBe(before);
    expect(extrudeGeometry(null, 1)).toBeNull();
  });
});

describe("meshEdit: smoothMesh", () => {
  it("recomputes normals and turns off flat shading", () => {
    const mesh = box(1);
    mesh.material.flatShading = true;
    const version = mesh.material.version;
    smoothMesh(mesh);
    expect(mesh.geometry.attributes.normal).toBeTruthy();
    expect(mesh.material.flatShading).toBe(false);
    expect(mesh.material.version).toBeGreaterThan(version);
  });

  it("returns the mesh unchanged when geometry is missing", () => {
    const mesh = { material: {} };
    expect(smoothMesh(mesh)).toBe(mesh);
  });
});

describe("meshEdit: subdivideMesh", () => {
  it("splits long edges into more vertices", () => {
    const mesh = box(2);
    const before = mesh.geometry.attributes.position.count;
    subdivideMesh(mesh);
    expect(mesh.geometry.attributes.position.count).toBeGreaterThan(before);
  });

  it("returns the mesh unchanged when geometry is missing", () => {
    const mesh = {};
    expect(subdivideMesh(mesh)).toBe(mesh);
  });
});

describe("meshEdit: mirrorMesh", () => {
  it("flips the scale on the chosen axis", () => {
    const mesh = box(1);
    mirrorMesh(mesh, "x");
    expect(mesh.scale.x).toBe(-1);
    mirrorMesh(mesh, "x");
    expect(mesh.scale.x).toBe(1);
    mirrorMesh(mesh, "y");
    expect(mesh.scale.y).toBe(-1);
    mirrorMesh(mesh, "z");
    expect(mesh.scale.z).toBe(-1);
  });

  it("ignores an invalid axis", () => {
    const mesh = box(1);
    mirrorMesh(mesh, "w");
    expect(mesh.scale.toArray()).toEqual([1, 1, 1]);
    expect(mirrorMesh(null, "x")).toBeNull();
  });
});

describe("meshEdit: dropToGround", () => {
  it("moves an object down so its lowest point sits on y=0", () => {
    const mesh = box(2, [0, 10, 0]);
    dropToGround(mesh);
    const bounds = new THREE.Box3().setFromObject(mesh);
    expect(bounds.min.y).toBeCloseTo(0, 5);
    expect(mesh.position.y).toBeCloseTo(1, 5);
  });

  it("works for a group with children", () => {
    const group = new THREE.Group();
    group.position.y = 4;
    group.add(box(1, [0, 0, 0]));
    dropToGround(group);
    const bounds = new THREE.Box3().setFromObject(group);
    expect(bounds.min.y).toBeCloseTo(0, 5);
  });

  it("ignores an empty object", () => {
    const group = new THREE.Group();
    group.position.y = 3;
    dropToGround(group);
    expect(group.position.y).toBe(3);
    expect(dropToGround(null)).toBeNull();
  });
});

describe("meshEdit: duplicateObject", () => {
  it("clones the object with a copy name and the same transform", () => {
    const mesh = box(1, [1, 2, 3]);
    mesh.rotation.set(0.1, 0.2, 0.3);
    mesh.scale.set(2, 2, 2);
    const copy = duplicateObject(mesh);
    expect(copy).not.toBe(mesh);
    expect(copy.name).toBe("Mesh copy");
    expect(copy.position.toArray()).toEqual([1, 2, 3]);
    expect(copy.rotation.x).toBeCloseTo(0.1, 6);
    expect(copy.scale.toArray()).toEqual([2, 2, 2]);
  });

  it("returns null for a missing object", () => {
    expect(duplicateObject(null)).toBeNull();
  });
});

describe("meshEdit: booleanMeshes", () => {
  it("unions two overlapping boxes", () => {
    const a = box(1);
    const b = box(1, [0.5, 0, 0]);
    const result = booleanMeshes([a, b], "union");
    expect(result.isMesh).toBe(true);
    expect(result.name).toBe("Union mesh");
    expect(result.castShadow).toBe(true);
    expect(result.receiveShadow).toBe(true);
    expect(result.userData.studioKind).toBe("mesh");
    result.geometry.computeBoundingBox();
    expect(result.geometry.boundingBox.max.x).toBeCloseTo(1, 1);
    expect(result.geometry.boundingBox.min.x).toBeCloseTo(-0.5, 1);
  });

  it("subtracts the second box from the first", () => {
    const a = box(1);
    const b = box(1, [0.5, 0, 0]);
    const result = booleanMeshes([a, b], "subtract");
    expect(result.name).toBe("Subtract mesh");
    result.geometry.computeBoundingBox();
    expect(result.geometry.boundingBox.min.x).toBeCloseTo(-0.5, 1);
    expect(result.geometry.boundingBox.max.x).toBeCloseTo(0, 1);
  });

  it("intersects two overlapping boxes", () => {
    const a = box(1);
    const b = box(1, [0.5, 0, 0]);
    const result = booleanMeshes([a, b], "intersect");
    expect(result.name).toBe("Intersection mesh");
    result.geometry.computeBoundingBox();
    expect(result.geometry.boundingBox.min.x).toBeCloseTo(0, 1);
    expect(result.geometry.boundingBox.max.x).toBeCloseTo(0.5, 1);
  });

  it("returns null for fewer than two meshes", () => {
    expect(booleanMeshes([], "union")).toBeNull();
    expect(booleanMeshes([box(1)], "union")).toBeNull();
  });

  it("returns null for an unknown operation", () => {
    expect(booleanMeshes([box(1), box(1)], "merge")).toBeNull();
  });

  it("ignores helper meshes", () => {
    const a = box(1);
    const helper = box(1);
    helper.userData.studioHelper = true;
    expect(booleanMeshes([a, helper], "union")).toBeNull();
  });

  it("exposes labels for every operation", () => {
    expect(BOOLEAN_LABELS).toEqual({
      union: "Union",
      subtract: "Subtract",
      intersect: "Intersect",
    });
  });
});
