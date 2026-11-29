import * as THREE from "three";

/**
 * Curve presets for the studio. Each one is swept into a thin tube mesh so it
 * keeps the usual selection, material and export behaviour of a mesh. The
 * control points stay editable from the inspector, so a curve can be reshaped
 * or extended after it has been placed.
 */
export const CURVES = [
  { key: "bezier", label: "Bezier" },
  { key: "helix", label: "Helix" },
  { key: "wave", label: "Wave" },
  { key: "circle", label: "Circle" },
];

export const CURVE_FIELDS = {
  bezier: [
    // The two endings are dragged in the viewport rather than from the panel,
    // so a curve can be extended past its default length.
    { key: "e0x", value: -1.3, min: -12, max: 12, step: 0.1, handleOnly: true },
    { key: "e0y", value: 0, min: -12, max: 12, step: 0.1, handleOnly: true },
    { key: "e0z", value: -0.9, min: -12, max: 12, step: 0.1, handleOnly: true },
    { key: "e1x", value: 1.3, min: -12, max: 12, step: 0.1, handleOnly: true },
    { key: "e1y", value: 1.2, min: -12, max: 12, step: 0.1, handleOnly: true },
    { key: "e1z", value: 0.9, min: -12, max: 12, step: 0.1, handleOnly: true },
    { key: "c1x", label: "Control 1 X", value: -0.4, min: -6, max: 6, step: 0.1 },
    { key: "c1y", label: "Control 1 Y", value: 2.1, min: -6, max: 6, step: 0.1 },
    { key: "c1z", label: "Control 1 Z", value: -0.5, min: -6, max: 6, step: 0.1 },
    { key: "c2x", label: "Control 2 X", value: 0.5, min: -6, max: 6, step: 0.1 },
    { key: "c2y", label: "Control 2 Y", value: 0.1, min: -6, max: 6, step: 0.1 },
    { key: "c2z", label: "Control 2 Z", value: 0.4, min: -6, max: 6, step: 0.1 },
    { key: "tube", label: "Thickness", value: 0.06, min: 0.01, max: 0.4, step: 0.01 },
  ],
  helix: [
    { key: "radius", label: "Radius", value: 0.8, min: 0.05, max: 6, step: 0.05 },
    { key: "height", label: "Height", value: 2.2, min: 0.1, max: 12, step: 0.1 },
    { key: "turns", label: "Turns", value: 2.4, min: 0.25, max: 12, step: 0.1 },
    { key: "tube", label: "Thickness", value: 0.06, min: 0.01, max: 0.4, step: 0.01 },
  ],
  wave: [
    { key: "length", label: "Length", value: 3, min: 0.2, max: 16, step: 0.1 },
    { key: "amplitude", label: "Amplitude", value: 0.5, min: 0, max: 4, step: 0.05 },
    { key: "frequency", label: "Waves", value: 2, min: 0.25, max: 12, step: 0.25 },
    { key: "tube", label: "Thickness", value: 0.06, min: 0.01, max: 0.4, step: 0.01 },
  ],
  circle: [
    { key: "radius", label: "Radius", value: 1.05, min: 0.05, max: 8, step: 0.05 },
    { key: "tube", label: "Thickness", value: 0.06, min: 0.01, max: 0.4, step: 0.01 },
  ],
};

export function normalizeCurveParams(key, params = {}) {
  const fields = CURVE_FIELDS[key] || CURVE_FIELDS.bezier;
  const next = {};
  fields.forEach((field) => {
    let value = Number(params[field.key]);
    if (!Number.isFinite(value)) value = field.value;
    if (field.min !== undefined) value = Math.max(field.min, value);
    if (field.max !== undefined) value = Math.min(field.max, value);
    next[field.key] = value;
  });
  return next;
}

export const defaultCurveParams = (key) => normalizeCurveParams(key, {});

function pathFor(key, p) {
  switch (key) {
    case "helix": {
      const points = [];
      const steps = Math.max(64, Math.round(p.turns * 40));
      for (let index = 0; index <= steps; index += 1) {
        const t = index / steps;
        const angle = t * Math.PI * 2 * p.turns;
        points.push(
          new THREE.Vector3(
            Math.cos(angle) * p.radius,
            t * p.height,
            Math.sin(angle) * p.radius
          )
        );
      }
      return { curve: new THREE.CatmullRomCurve3(points), closed: false };
    }
    case "wave": {
      const points = [];
      const steps = 96;
      for (let index = 0; index <= steps; index += 1) {
        const t = index / steps;
        const x = -p.length / 2 + t * p.length;
        points.push(
          new THREE.Vector3(
            x,
            p.amplitude + Math.sin(t * Math.PI * 2 * p.frequency) * p.amplitude,
            0
          )
        );
      }
      return { curve: new THREE.CatmullRomCurve3(points), closed: false };
    }
    case "circle": {
      // A closed circle is swept as a ring standing on the ground plane. The
      // sampled points repeat the first one at the seam so the Catmull-Rom
      // interpolation closes without a visible notch.
      const points = [];
      const steps = 96;
      for (let index = 0; index < steps; index += 1) {
        const angle = (index / steps) * Math.PI * 2;
        points.push(
          new THREE.Vector3(Math.cos(angle) * p.radius, Math.sin(angle) * p.radius, 0)
        );
      }
      return { curve: new THREE.CatmullRomCurve3(points, true, "centripetal"), closed: true };
    }
    case "bezier":
    default:
      return {
        curve: new THREE.CubicBezierCurve3(
          new THREE.Vector3(p.e0x, p.e0y, p.e0z),
          new THREE.Vector3(p.c1x, p.c1y, p.c1z),
          new THREE.Vector3(p.c2x, p.c2y, p.c2z),
          new THREE.Vector3(p.e1x, p.e1y, p.e1z)
        ),
        closed: false,
      };
  }
}

function tubeGeometry(key, params) {
  const p = normalizeCurveParams(key, params);
  const { curve, closed } = pathFor(key, p);
  // Two-sided shading keeps the hollow ends of the tube from being see-through
  // when the camera looks straight down the curve, and a few more radial
  // segments keep the swept circle round at the ends.
  const geometry = new THREE.TubeGeometry(curve, 192, p.tube, 16, closed);
  // The swept tube is centred in X/Z and rested on y=0, like every other
  // inserted object. The offset is kept so the viewport handles can be placed
  // on the visible curve while the parameters stay in raw curve space.
  geometry.computeBoundingBox();
  const box = geometry.boundingBox;
  const offset = new THREE.Vector3(
    -((box.min.x + box.max.x) / 2),
    -box.min.y,
    -((box.min.z + box.max.z) / 2)
  );
  geometry.translate(offset.x, offset.y, offset.z);
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return { geometry, offset: offset.toArray() };
}

/** Builds one curve as a named tube mesh resting on the ground plane. */
export function createCurve(key, params) {
  const item = CURVES.find((entry) => entry.key === key) || CURVES[0];
  const values = normalizeCurveParams(item.key, params);
  const { geometry, offset } = tubeGeometry(item.key, values);
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({
      color: "#b4aee6",
      roughness: 0.45,
      metalness: 0.08,
      side: THREE.DoubleSide,
    })
  );
  mesh.name = `${item.label} curve`;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.userData = {
    ...mesh.userData,
    studioCurve: { key: item.key, params: values, offset },
    studioKind: "curve",
  };
  return mesh;
}

/** Rebuilds a curve's tube from new control values, in place. */
export function reshapeCurve(mesh, params) {
  const stored = mesh.userData?.studioCurve;
  if (!stored) return mesh;
  const next = normalizeCurveParams(stored.key, params);
  const { geometry, offset } = tubeGeometry(stored.key, next);
  mesh.geometry.dispose();
  mesh.geometry = geometry;
  mesh.userData.studioCurve = { key: stored.key, params: next, offset };
  return mesh;
}

/**
 * Draggable handles for a curve, in the curve's local space. The two bezier
 * endings are the "extend" handles (red); everything else reshapes the curve
 * (violet). The first two points of the bezier list also form the guide line.
 */
export function curveHandles(key, params = {}, offset = [0, 0, 0]) {
  const p = normalizeCurveParams(key, params);
  const [ox, oy, oz] = offset;
  // Handle positions live in the mesh's space, which is the raw curve space
  // shifted by the settle offset applied to the tube geometry.
  const at = (x, y, z) => [x + ox, y + oy, z + oz];
  switch (key) {
    case "bezier":
      return {
        points: [
          { key: "start", label: "Start", position: at(p.e0x, p.e0y, p.e0z), kind: "end" },
          { key: "c1", label: "Control 1", position: at(p.c1x, p.c1y, p.c1z), kind: "shape" },
          { key: "c2", label: "Control 2", position: at(p.c2x, p.c2y, p.c2z), kind: "shape" },
          { key: "end", label: "End", position: at(p.e1x, p.e1y, p.e1z), kind: "end" },
        ],
        guide: ["start", "c1", "c2", "end"],
      };
    case "circle":
      return {
        points: [
          { key: "radius", label: "Radius", position: at(p.radius, 0, 0), kind: "shape" },
        ],
        guide: [],
      };
    case "helix":
      return {
        points: [
          { key: "radius", label: "Radius", position: at(p.radius, p.height / 2, 0), kind: "shape" },
          { key: "height", label: "Height", position: at(0, p.height, 0), kind: "shape" },
        ],
        guide: [],
      };
    case "wave":
      return {
        points: [
          { key: "length", label: "Length", position: at(p.length / 2, p.amplitude, 0), kind: "shape" },
          { key: "amplitude", label: "Amplitude", position: at(0, p.amplitude * 2, 0), kind: "shape" },
        ],
        guide: [],
      };
    default:
      return { points: [], guide: [] };
  }
}

/** Applies a dragged handle (in local space) and rebuilds the tube. */
export function applyCurveHandle(mesh, handle, point) {
  const stored = mesh.userData?.studioCurve;
  if (!stored || !point) return mesh;
  const next = { ...stored.params };
  // Undo the settle offset: parameters live in raw curve space.
  const [ox, oy, oz] = stored.offset || [0, 0, 0];
  const x = (Number(point.x) || 0) - ox;
  const y = (Number(point.y) || 0) - oy;
  const z = (Number(point.z) || 0) - oz;

  if (stored.key === "bezier") {
    if (handle === "start") {
      next.e0x = x;
      next.e0y = y;
      next.e0z = z;
    } else if (handle === "end") {
      next.e1x = x;
      next.e1y = y;
      next.e1z = z;
    } else if (handle === "c1") {
      next.c1x = x;
      next.c1y = y;
      next.c1z = z;
    } else if (handle === "c2") {
      next.c2x = x;
      next.c2y = y;
      next.c2z = z;
    }
  } else if (handle === "radius") {
    next.radius = stored.key === "helix" ? Math.hypot(x, z) : Math.hypot(x, y);
  } else if (handle === "height" && stored.key === "helix") {
    next.height = y;
  } else if (handle === "length" && stored.key === "wave") {
    next.length = Math.abs(x) * 2;
  } else if (handle === "amplitude" && stored.key === "wave") {
    next.amplitude = Math.max(0, y / 2);
  }

  return reshapeCurve(mesh, next);
}
