import { describe, expect, it } from "vitest";
import * as THREE from "three";
import {
  CURVES,
  CURVE_FIELDS,
  normalizeCurveParams,
  defaultCurveParams,
  createCurve,
  reshapeCurve,
  curveHandles,
  applyCurveHandle,
} from "../curves";

const bounds = (mesh) => {
  mesh.geometry.computeBoundingBox();
  return mesh.geometry.boundingBox;
};

describe("curves: catalog", () => {
  it("lists the four curve presets", () => {
    expect(CURVES.map((item) => item.key)).toEqual(["bezier", "helix", "wave", "circle"]);
    CURVES.forEach((item) => expect(item.label).toBeTruthy());
  });

  it("defines fields for every curve", () => {
    CURVES.forEach((item) => {
      expect(Array.isArray(CURVE_FIELDS[item.key])).toBe(true);
      expect(CURVE_FIELDS[item.key].length).toBeGreaterThan(0);
    });
  });
});

describe("curves: normalizeCurveParams", () => {
  it("returns the default values when params are missing", () => {
    expect(normalizeCurveParams("bezier", {})).toEqual({
      e0x: -1.3,
      e0y: 0,
      e0z: -0.9,
      e1x: 1.3,
      e1y: 1.2,
      e1z: 0.9,
      c1x: -0.4,
      c1y: 2.1,
      c1z: -0.5,
      c2x: 0.5,
      c2y: 0.1,
      c2z: 0.4,
      tube: 0.06,
    });
    expect(normalizeCurveParams("helix", {})).toEqual({
      radius: 0.8,
      height: 2.2,
      turns: 2.4,
      tube: 0.06,
    });
    expect(normalizeCurveParams("wave", {})).toEqual({
      length: 3,
      amplitude: 0.5,
      frequency: 2,
      tube: 0.06,
    });
    expect(normalizeCurveParams("circle", {})).toEqual({ radius: 1.05, tube: 0.06 });
  });

  it("keeps valid values", () => {
    expect(normalizeCurveParams("circle", { radius: 3, tube: 0.2 })).toEqual({
      radius: 3,
      tube: 0.2,
    });
  });

  it("clamps values to the field range", () => {
    expect(normalizeCurveParams("circle", { radius: 999, tube: 99 })).toEqual({
      radius: 8,
      tube: 0.4,
    });
    expect(normalizeCurveParams("circle", { radius: -5, tube: 0 })).toEqual({
      radius: 0.05,
      tube: 0.01,
    });
    expect(normalizeCurveParams("helix", { turns: 0.01, height: 100 })).toMatchObject({
      turns: 0.25,
      height: 12,
    });
    expect(normalizeCurveParams("wave", { amplitude: -3, frequency: 100 })).toMatchObject({
      amplitude: 0,
      frequency: 12,
    });
  });

  it("falls back to defaults for non-numeric input", () => {
    expect(normalizeCurveParams("circle", { radius: "abc", tube: undefined })).toEqual({
      radius: 1.05,
      tube: 0.06,
    });
  });

  it("treats null as zero and clamps it to the minimum", () => {
    expect(normalizeCurveParams("circle", { tube: null }).tube).toBe(0.01);
  });

  it("uses the bezier fields for an unknown key", () => {
    expect(Object.keys(normalizeCurveParams("unknown", {}))).toEqual(
      CURVE_FIELDS.bezier.map((field) => field.key)
    );
  });

  it("defaultCurveParams matches normalizeCurveParams with no input", () => {
    CURVES.forEach((item) => {
      expect(defaultCurveParams(item.key)).toEqual(normalizeCurveParams(item.key, {}));
    });
  });
});

describe("curves: createCurve", () => {
  it.each(CURVES.map((item) => [item.key, item.label]))(
    "builds %s as a named tube mesh resting on the ground",
    (key, label) => {
      const mesh = createCurve(key);
      expect(mesh.isMesh).toBe(true);
      expect(mesh.name).toBe(`${label} curve`);
      expect(mesh.castShadow).toBe(true);
      expect(mesh.receiveShadow).toBe(true);
      expect(mesh.material.side).toBe(THREE.DoubleSide);
      expect(mesh.userData.studioKind).toBe("curve");
      expect(mesh.userData.studioCurve.key).toBe(key);
      expect(mesh.userData.studioCurve.offset).toHaveLength(3);
      const box = bounds(mesh);
      expect(box.min.y).toBeCloseTo(0, 5);
      expect((box.min.x + box.max.x) / 2).toBeCloseTo(0, 5);
      expect((box.min.z + box.max.z) / 2).toBeCloseTo(0, 5);
    }
  );

  it("uses the requested dimensions", () => {
    const circle = createCurve("circle", { radius: 2, tube: 0.1 });
    const box = bounds(circle);
    expect(box.max.x - box.min.x).toBeCloseTo(4.2, 1);
    expect(box.max.y - box.min.y).toBeCloseTo(4.2, 1);
    expect(circle.userData.studioCurve.params).toEqual({ radius: 2, tube: 0.1 });
  });

  it("falls back to a bezier curve for an unknown key", () => {
    const mesh = createCurve("unknown");
    expect(mesh.name).toBe("Bezier curve");
    expect(mesh.userData.studioCurve.key).toBe("bezier");
  });
});

describe("curves: reshapeCurve", () => {
  it("rebuilds the tube and keeps the name and material", () => {
    const mesh = createCurve("circle", { radius: 1 });
    const material = mesh.material;
    reshapeCurve(mesh, { radius: 3 });
    expect(mesh.name).toBe("Circle curve");
    expect(mesh.material).toBe(material);
    expect(mesh.userData.studioCurve.params.radius).toBe(3);
    expect(bounds(mesh).max.x - bounds(mesh).min.x).toBeCloseTo(6.12, 1);
  });

  it("clamps reshaped values", () => {
    const mesh = createCurve("circle");
    reshapeCurve(mesh, { radius: 100 });
    expect(mesh.userData.studioCurve.params.radius).toBe(8);
  });

  it("does nothing to a mesh that is not a studio curve", () => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial());
    const geometry = mesh.geometry;
    expect(reshapeCurve(mesh, { radius: 2 })).toBe(mesh);
    expect(mesh.geometry).toBe(geometry);
  });
});

describe("curves: handles", () => {
  it("returns four handles and a guide for a bezier curve", () => {
    const handles = curveHandles("bezier", {}, [0, 0, 0]);
    expect(handles.points.map((point) => point.key)).toEqual(["start", "c1", "c2", "end"]);
    expect(handles.points.map((point) => point.kind)).toEqual(["end", "shape", "shape", "end"]);
    expect(handles.guide).toEqual(["start", "c1", "c2", "end"]);
  });

  it("returns the shape handles for circle, helix and wave", () => {
    expect(curveHandles("circle", {}, [0, 0, 0]).points.map((point) => point.key)).toEqual([
      "radius",
    ]);
    expect(curveHandles("helix", {}, [0, 0, 0]).points.map((point) => point.key)).toEqual([
      "radius",
      "height",
    ]);
    expect(curveHandles("wave", {}, [0, 0, 0]).points.map((point) => point.key)).toEqual([
      "length",
      "amplitude",
    ]);
  });

  it("applies the settle offset to handle positions", () => {
    const handles = curveHandles("circle", { radius: 2 }, [1, 2, 3]);
    expect(handles.points[0].position).toEqual([3, 2, 3]);
  });

  it("returns no handles for an unknown curve", () => {
    expect(curveHandles("unknown", {}, [0, 0, 0])).toEqual({ points: [], guide: [] });
  });

  it("round-trips every bezier handle through applyCurveHandle", () => {
    const mesh = createCurve("bezier");
    const handles = curveHandles("bezier", mesh.userData.studioCurve.params, mesh.userData.studioCurve.offset);
    handles.points.forEach((point) => {
      applyCurveHandle(mesh, point.key, {
        x: point.position[0],
        y: point.position[1],
        z: point.position[2],
      });
    });
    expect(mesh.userData.studioCurve.params).toEqual(normalizeCurveParams("bezier", {}));
  });

  it("moves a bezier control point to the dragged position", () => {
    const mesh = createCurve("bezier");
    const near = (params, expected) => {
      Object.entries(expected).forEach(([key, value]) => {
        expect(params[key]).toBeCloseTo(value, 2);
      });
    };
    // Each drag re-settles the tube, so read the current offset before every drag.
    const drag = (handle, raw) => {
      const [ox, oy, oz] = mesh.userData.studioCurve.offset;
      applyCurveHandle(mesh, handle, { x: raw[0] + ox, y: raw[1] + oy, z: raw[2] + oz });
    };
    drag("c1", [1, 2, 3]);
    near(mesh.userData.studioCurve.params, { c1x: 1, c1y: 2, c1z: 3 });
    drag("start", [-2, 0.5, 1]);
    near(mesh.userData.studioCurve.params, { e0x: -2, e0y: 0.5, e0z: 1 });
    drag("end", [4, 1, -1]);
    near(mesh.userData.studioCurve.params, { e1x: 4, e1y: 1, e1z: -1 });
    drag("c2", [0, 1, 0]);
    near(mesh.userData.studioCurve.params, { c2x: 0, c2y: 1, c2z: 0 });
  });

  it("round-trips the circle, helix and wave handles", () => {
    const circle = createCurve("circle", { radius: 2 });
    const [cx, cy, cz] = circle.userData.studioCurve.offset;
    applyCurveHandle(circle, "radius", { x: 3 + cx, y: 0 + cy, z: 0 + cz });
    expect(circle.userData.studioCurve.params.radius).toBeCloseTo(3, 5);

    const helix = createCurve("helix", { radius: 1.5, height: 4 });
    const [hx, hy, hz] = helix.userData.studioCurve.offset;
    applyCurveHandle(helix, "radius", { x: 2 + hx, y: 0 + hy, z: 0 + hz });
    expect(helix.userData.studioCurve.params.radius).toBeCloseTo(2, 5);
    applyCurveHandle(helix, "height", { x: 0 + hx, y: 6 + hy, z: 0 + hz });
    expect(helix.userData.studioCurve.params.height).toBeCloseTo(6, 2);

    const wave = createCurve("wave", { length: 4, amplitude: 1 });
    const [wx, wy, wz] = wave.userData.studioCurve.offset;
    applyCurveHandle(wave, "length", { x: 3 + wx, y: 0 + wy, z: 0 + wz });
    expect(wave.userData.studioCurve.params.length).toBeCloseTo(6, 2);
    applyCurveHandle(wave, "amplitude", { x: 0 + wx, y: 2 + wy, z: 0 + wz });
    expect(wave.userData.studioCurve.params.amplitude).toBeCloseTo(1, 5);
  });

  it("clamps dragged values and ignores invalid input", () => {
    const mesh = createCurve("wave");
    const [ox, oy, oz] = mesh.userData.studioCurve.offset;
    applyCurveHandle(mesh, "amplitude", { x: ox, y: -10 + oy, z: oz });
    expect(mesh.userData.studioCurve.params.amplitude).toBe(0);
    const before = mesh.userData.studioCurve.params;
    expect(applyCurveHandle(mesh, "length", null)).toBe(mesh);
    expect(mesh.userData.studioCurve.params).toEqual(before);
    const plain = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial());
    expect(applyCurveHandle(plain, "radius", { x: 1, y: 1, z: 1 })).toBe(plain);
  });
});
