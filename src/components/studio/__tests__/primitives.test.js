import { describe, expect, it } from "vitest";
import * as THREE from "three";
import {
  PRIMITIVES,
  PRIMITIVE_FIELDS,
  normalizeParams,
  defaultPrimitiveParams,
  settleGeometry,
  createPrimitive,
  reshapePrimitive,
} from "../primitives";

const bounds = (mesh) => {
  mesh.geometry.computeBoundingBox();
  return mesh.geometry.boundingBox;
};

describe("primitives: catalog", () => {
  it("lists the nine basic meshes with labels", () => {
    expect(PRIMITIVES.map((item) => item.key)).toEqual([
      "cube",
      "sphere",
      "cylinder",
      "cone",
      "capsule",
      "torus",
      "knot",
      "star",
      "plane",
    ]);
    PRIMITIVES.forEach((item) => expect(item.label).toBeTruthy());
  });

  it("defines fields for every primitive", () => {
    PRIMITIVES.forEach((item) => {
      expect(Array.isArray(PRIMITIVE_FIELDS[item.key])).toBe(true);
      expect(PRIMITIVE_FIELDS[item.key].length).toBeGreaterThan(0);
    });
  });
});

describe("primitives: normalizeParams", () => {
  it("returns the default values when params are missing", () => {
    expect(normalizeParams("cube", {})).toEqual({ width: 1.4, height: 1.4, depth: 1.4 });
    expect(normalizeParams("sphere", {})).toEqual({
      radius: 0.8,
      widthSegments: 32,
      heightSegments: 24,
    });
    expect(normalizeParams("plane", {})).toEqual({
      width: 2.2,
      height: 2.2,
      widthSegments: 1,
      heightSegments: 1,
    });
    expect(normalizeParams("cylinder", {})).toEqual({
      radiusTop: 0.7,
      radiusBottom: 0.7,
      height: 1.8,
      radialSegments: 32,
    });
    expect(normalizeParams("cone", {})).toEqual({ radius: 0.8, height: 1.8, radialSegments: 32 });
    expect(normalizeParams("capsule", {})).toEqual({
      radius: 0.5,
      length: 1,
      capSegments: 8,
      radialSegments: 20,
    });
    expect(normalizeParams("torus", {})).toEqual({
      radius: 0.8,
      tube: 0.28,
      radialSegments: 18,
      tubularSegments: 48,
    });
    expect(normalizeParams("knot", {})).toEqual({ radius: 0.7, tube: 0.22, p: 2, q: 3 });
    expect(normalizeParams("star", {})).toEqual({ radius: 0.7, depth: 0.12, points: 5 });
  });

  it("keeps valid user values", () => {
    expect(normalizeParams("cube", { width: 20, height: 5, depth: 3 })).toEqual({
      width: 20,
      height: 5,
      depth: 3,
    });
  });

  it("clamps values below the minimum", () => {
    expect(normalizeParams("cube", { width: -5, height: 0, depth: 0.001 })).toEqual({
      width: 0.05,
      height: 0.05,
      depth: 0.05,
    });
    expect(normalizeParams("sphere", { radius: 0 }).radius).toBe(0.05);
    expect(normalizeParams("cylinder", { radiusTop: -1 }).radiusTop).toBe(0);
  });

  it("clamps values above the maximum", () => {
    expect(normalizeParams("sphere", { widthSegments: 500, heightSegments: 500 })).toMatchObject({
      widthSegments: 96,
      heightSegments: 64,
    });
    expect(normalizeParams("plane", { widthSegments: 999, heightSegments: 999 })).toMatchObject({
      widthSegments: 64,
      heightSegments: 64,
    });
    expect(normalizeParams("knot", { p: 99, q: 99 })).toMatchObject({ p: 12, q: 12 });
    expect(normalizeParams("star", { radius: 999, depth: 0, points: 99 })).toEqual({
      radius: 999,
      depth: 0.01,
      points: 12,
    });
  });

  it("rounds integer fields", () => {
    expect(normalizeParams("sphere", { widthSegments: 12.6 }).widthSegments).toBe(13);
    expect(normalizeParams("knot", { p: 2.4, q: 3.5 })).toMatchObject({ p: 2, q: 4 });
  });

  it("falls back to defaults for non-numeric input", () => {
    expect(normalizeParams("cube", { width: "abc", height: undefined, depth: "abc" })).toEqual({
      width: 1.4,
      height: 1.4,
      depth: 1.4,
    });
    expect(normalizeParams("cube", { width: Infinity }).width).toBe(1.4);
  });

  it("treats null as zero and clamps it to the minimum", () => {
    expect(normalizeParams("cube", { width: null }).width).toBe(0.05);
  });

  it("accepts numeric strings", () => {
    expect(normalizeParams("cube", { width: "3.5" }).width).toBe(3.5);
  });

  it("uses the cube fields for an unknown key", () => {
    expect(normalizeParams("unknown", { width: 2 })).toEqual({ width: 2, height: 1.4, depth: 1.4 });
  });

  it("defaultPrimitiveParams matches normalizeParams with no input", () => {
    PRIMITIVES.forEach((item) => {
      expect(defaultPrimitiveParams(item.key)).toEqual(normalizeParams(item.key, {}));
    });
  });
});

describe("primitives: settleGeometry", () => {
  it("centres in X/Z and rests the lowest point on y=0", () => {
    const geometry = settleGeometry(new THREE.BoxGeometry(2, 4, 6).translate(10, 20, -3));
    geometry.computeBoundingBox();
    const box = geometry.boundingBox;
    expect(box.min.y).toBeCloseTo(0, 6);
    expect((box.min.x + box.max.x) / 2).toBeCloseTo(0, 6);
    expect((box.min.z + box.max.z) / 2).toBeCloseTo(0, 6);
    expect(box.max.y).toBeCloseTo(4, 6);
  });

  it("computes a bounding sphere", () => {
    const geometry = settleGeometry(new THREE.BoxGeometry(1, 1, 1));
    expect(geometry.boundingSphere).toBeTruthy();
    expect(geometry.boundingSphere.radius).toBeGreaterThan(0);
  });
});

describe("primitives: createPrimitive", () => {
  it.each(PRIMITIVES.map((item) => [item.key, item.label]))(
    "builds %s as a named mesh resting on the ground",
    (key, label) => {
      const mesh = createPrimitive(key);
      expect(mesh.isMesh).toBe(true);
      expect(mesh.name).toBe(label);
      expect(mesh.castShadow).toBe(key !== "plane");
      expect(mesh.receiveShadow).toBe(true);
      expect(mesh.userData.studioKind).toBe("mesh");
      expect(mesh.userData.studioPrimitive.key).toBe(key);
      const box = bounds(mesh);
      expect(box.min.y).toBeCloseTo(0, 5);
      expect((box.min.x + box.max.x) / 2).toBeCloseTo(0, 5);
      expect((box.min.z + box.max.z) / 2).toBeCloseTo(0, 5);
    }
  );

  it("uses the requested dimensions", () => {
    const mesh = createPrimitive("cube", { width: 20, height: 5, depth: 3 });
    const box = bounds(mesh);
    expect(box.max.x - box.min.x).toBeCloseTo(20, 5);
    expect(box.max.y - box.min.y).toBeCloseTo(5, 5);
    expect(box.max.z - box.min.z).toBeCloseTo(3, 5);
    expect(mesh.userData.studioPrimitive.params).toEqual({ width: 20, height: 5, depth: 3 });
  });

  it("clamps dimensions before building the geometry", () => {
    const mesh = createPrimitive("cube", { width: -10, height: 1, depth: 1 });
    expect(bounds(mesh).max.x - bounds(mesh).min.x).toBeCloseTo(0.05, 5);
    expect(mesh.userData.studioPrimitive.params.width).toBe(0.05);
  });

  it("makes the plane double sided and keeps it out of the shadow map", () => {
    const plane = createPrimitive("plane", { width: 20, height: 20 });
    expect(plane.material.side).toBe(THREE.DoubleSide);
    expect(plane.castShadow).toBe(false);
    expect(plane.receiveShadow).toBe(true);
    expect(plane.userData.studioNoCast).toBe(true);
    const box = bounds(plane);
    expect(box.max.x - box.min.x).toBeCloseTo(20, 5);
    expect(box.max.z - box.min.z).toBeCloseTo(20, 5);
    expect(box.max.y - box.min.y).toBeCloseTo(0, 5);
  });

  it("keeps solid meshes in the shadow map and single sided", () => {
    const cube = createPrimitive("cube");
    expect(cube.castShadow).toBe(true);
    expect(cube.userData.studioNoCast).toBeUndefined();
    expect(cube.material.side).toBe(THREE.FrontSide);
  });

  it("falls back to a cube for an unknown key", () => {
    const mesh = createPrimitive("does-not-exist");
    expect(mesh.name).toBe("Cube");
    expect(mesh.userData.studioPrimitive.key).toBe("cube");
  });

  it("builds a five-point star as an extruded mesh", () => {
    const star = createPrimitive("star", { radius: 1, depth: 0.2, points: 5 });
    expect(star.name).toBe("Star");
    expect(star.geometry.type).toBe("ExtrudeGeometry");
    expect(star.castShadow).toBe(true);
    const box = bounds(star);
    expect(box.min.y).toBeCloseTo(0, 5);
    expect((box.min.x + box.max.x) / 2).toBeCloseTo(0, 5);
    expect((box.min.z + box.max.z) / 2).toBeCloseTo(0, 5);
    // A five-point star is wider than it is tall once the top tip is upright.
    expect(box.max.x - box.min.x).toBeGreaterThan(box.max.y - box.min.y);
    expect(box.max.y).toBeGreaterThan(1.8);
    expect(box.max.z - box.min.z).toBeGreaterThanOrEqual(0.2);
  });

  it("uses the requested number of star points", () => {
    const five = createPrimitive("star", { radius: 1, points: 5 });
    const seven = createPrimitive("star", { radius: 1, points: 7 });
    expect(seven.geometry.attributes.position.count).toBeGreaterThan(
      five.geometry.attributes.position.count
    );
  });
});

describe("primitives: reshapePrimitive", () => {
  it("rebuilds the geometry and keeps name, material and transform", () => {
    const mesh = createPrimitive("cube", { width: 1, height: 1, depth: 1 });
    mesh.position.set(3, 4, 5);
    const material = mesh.material;
    reshapePrimitive(mesh, { width: 4, height: 2, depth: 6 });
    const box = bounds(mesh);
    expect(box.max.x - box.min.x).toBeCloseTo(4, 5);
    expect(box.max.y - box.min.y).toBeCloseTo(2, 5);
    expect(box.max.z - box.min.z).toBeCloseTo(6, 5);
    expect(box.min.y).toBeCloseTo(0, 5);
    expect(mesh.name).toBe("Cube");
    expect(mesh.material).toBe(material);
    expect(mesh.position.toArray()).toEqual([3, 4, 5]);
    expect(mesh.userData.studioPrimitive.params).toEqual({ width: 4, height: 2, depth: 6 });
  });

  it("clamps reshaped values", () => {
    const mesh = createPrimitive("sphere");
    reshapePrimitive(mesh, { radius: 0, widthSegments: 1000, heightSegments: 1 });
    expect(mesh.userData.studioPrimitive.params).toEqual({
      radius: 0.05,
      widthSegments: 96,
      heightSegments: 2,
    });
  });

  it("does nothing to a mesh that is not a studio primitive", () => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial());
    const geometry = mesh.geometry;
    expect(reshapePrimitive(mesh, { width: 5 })).toBe(mesh);
    expect(mesh.geometry).toBe(geometry);
  });
});
