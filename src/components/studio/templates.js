import * as THREE from "three";
import { MESH_PARAMS, planFromSpec } from "./ai/sceneSpec.js";

/**
 * Built-in studio templates.
 *
 * A template is an ordinary scene-spec plan: every part is a primitive mesh
 * with its own name, colour and material. Nothing here touches three.js
 * directly, so the same plan can be built by the template button, by the AI
 * command layer, or by a future backend. Every part stays editable after the
 * build because the result is a plain group of meshes.
 */

const RED = "#c41429";
const WHITE = "#f5f1e6";
const GLASS = "#0a1a24";
const SILVER = "#cfd4da";
const STEEL = "#8d949d";
const BLACK = "#17191d";
const TIRE = "#22252a";

const PI = Math.PI;
const round = (value) => Math.round(value * 1000) / 1000;

/** R = Rx * Ry * Rz, the same order three.js uses for Euler "XYZ". */
function rotate([x, y, z], [rx = 0, ry = 0, rz = 0]) {
  let px = x;
  let py = y;
  let pz = z;

  let c = Math.cos(rz);
  let s = Math.sin(rz);
  [px, py] = [px * c - py * s, px * s + py * c];

  c = Math.cos(ry);
  s = Math.sin(ry);
  [px, pz] = [px * c + pz * s, -px * s + pz * c];

  c = Math.cos(rx);
  s = Math.sin(rx);
  [py, pz] = [py * c - pz * s, py * s + pz * c];

  return [px, py, pz];
}

const defaultsFor = (mesh) =>
  Object.fromEntries(
    Object.entries(MESH_PARAMS[mesh]).map(([key, field]) => [key, field.value])
  );

/**
 * Offset from the mesh origin (the bottom of its settled geometry) to the
 * centre of that geometry, in local space.
 */
function localCentre(mesh, params) {
  switch (mesh) {
    case "sphere":
      return [0, params.radius, 0];
    case "cylinder":
    case "cone":
      return [0, params.height / 2, 0];
    case "capsule":
      return [0, params.length / 2 + params.radius, 0];
    case "torus":
    case "knot":
      return [0, params.radius + params.tube, 0];
    case "star": {
      const count = Math.round(params.points || 5);
      const lowest = count % 2 === 1 ? Math.cos(Math.PI / count) : 1;
      return [0, (params.radius * (1 + lowest)) / 2, 0];
    }
    case "plane":
      return [0, 0, 0];
    case "cube":
    default:
      return [0, params.height / 2, 0];
  }
}

/**
 * Helicopter assembled from primitives. Coordinates are metres: Y is up, the
 * nose points along +Z, and the skids rest on y = 0. Parts are positioned by
 * their visual centre; `part` works back to the bottom-anchored mesh origin.
 */
export function buildHelicopterSpec() {
  const nodes = [];
  let seq = 0;

  const part = (mesh, name, params, center, options = {}) => {
    const full = { ...defaultsFor(mesh), ...params };
    const rotation = options.rotation || [0, 0, 0];
    const scale = options.scale || [1, 1, 1];
    const offset = rotate(
      localCentre(mesh, full).map((value, index) => value * scale[index]),
      rotation
    );
    seq += 1;
    nodes.push({
      id: `heli-${seq}`,
      parent: "",
      name,
      mesh,
      params: full,
      position: center.map((value, index) => round(value - offset[index])),
      rotation: rotation.map(round),
      scale,
      color: options.color || RED,
      material: options.material || "paint",
    });
  };

  const sphere = (name, radius, scale, center, color, material = "paint", options = {}) =>
    part(
      "sphere",
      name,
      {
        radius,
        widthSegments: options.widthSegments || 40,
        heightSegments: options.heightSegments || 28,
      },
      center,
      { ...options, scale, color, material }
    );

  const box = (name, [width, height, depth], center, color, material = "paint", options = {}) =>
    part("cube", name, { width, height, depth }, center, {
      ...options,
      color,
      material,
    });

  const cylinder = (
    name,
    { radiusTop, radiusBottom, radius, height, sides = 20 },
    center,
    color,
    material = "paint",
    options = {}
  ) => {
    const top = radiusTop ?? radius;
    const bottom = radiusBottom ?? radius ?? top;
    return part(
      "cylinder",
      name,
      {
        radiusTop: top,
        radiusBottom: bottom,
        height,
        radialSegments: sides,
      },
      center,
      { ...options, color, material }
    );
  };

  const torus = (
    name,
    { radius, tube, sides = 12, segments = 56 },
    center,
    color,
    material = "paint",
    options = {}
  ) =>
    part(
      "torus",
      name,
      { radius, tube, radialSegments: sides, tubularSegments: segments },
      center,
      { ...options, color, material }
    );

  const star = (name, { radius, depth, points = 5 }, center, color, options = {}) =>
    part("star", name, { radius, depth, points }, center, {
      ...options,
      color,
      material: options.material || "paint",
    });

  // ------------------------------------------------------------------
  // Landing skids: two long tubes, four struts, cross tubes and grips.
  // ------------------------------------------------------------------
  [1, -1].forEach((side) => {
    const x = side * 0.95;
    const label = side === 1 ? "R" : "L";

    cylinder(
      `Skid rail ${label}`,
      { radius: 0.085, height: 4.7, sides: 20 },
      [x, 0.1, 0.1],
      RED,
      "paint",
      { rotation: [PI / 2, 0, 0] }
    );
    sphere(`Skid rail front cap ${label}`, 0.086, [1, 1, 1], [x, 0.1, 2.45], RED);
    sphere(`Skid rail rear cap ${label}`, 0.086, [1, 1, 1], [x, 0.1, -2.25], RED);

    cylinder(
      `Skid front curve ${label}`,
      { radius: 0.08, height: 0.62 },
      [x, 0.3, 2.68],
      RED,
      "paint",
      { rotation: [0.98, 0, 0] }
    );
    sphere(`Skid front tip ${label}`, 0.081, [1, 1, 1], [x, 0.47, 2.94], RED);

    cylinder(
      `Skid rear curve ${label}`,
      { radius: 0.08, height: 0.58 },
      [x, 0.29, -2.46],
      RED,
      "paint",
      { rotation: [-0.98, 0, 0] }
    );
    sphere(`Skid rear tip ${label}`, 0.081, [1, 1, 1], [x, 0.45, -2.7], RED);

    cylinder(
      `Skid rubber grip ${label}`,
      { radius: 0.1, height: 0.58, sides: 18 },
      [x, 0.1, 1.78],
      TIRE,
      "rubber",
      { rotation: [PI / 2, 0, 0] }
    );

    [1.32, -1.12].forEach((z, index) => {
      cylinder(
        `Skid strut ${label} ${index === 0 ? "front" : "rear"}`,
        { radius: 0.07, height: 1.38, sides: 18 },
        [side * 0.806, 0.775, z],
        RED,
        "paint",
        { rotation: [0, 0, side * 0.21] }
      );
      sphere(`Strut foot ${label} ${index}`, 0.09, [1, 1, 1], [side * 0.95, 0.13, z], RED);
      sphere(`Strut mount ${label} ${index}`, 0.095, [1, 1, 1], [side * 0.655, 1.48, z], RED);
    });
  });

  [-1.42, 1.42].forEach((z, index) => {
    cylinder(
      `Skid cross tube ${index + 1}`,
      { radius: 0.075, height: 1.9, sides: 18 },
      [0, 0.1, z],
      RED,
      "paint",
      { rotation: [0, 0, PI / 2] }
    );
  });

  // ------------------------------------------------------------------
  // Fuselage, white belly and nose, tinted canopy and side glazing.
  // ------------------------------------------------------------------
  sphere("Fuselage body", 1, [1.0, 1.2, 2.25], [0, 2.68, -0.25], RED, "paint", {
    widthSegments: 56,
    heightSegments: 36,
  });
  sphere("White belly", 1, [0.97, 0.68, 2.08], [0, 1.88, -0.2], WHITE, "paint", {
    widthSegments: 48,
    heightSegments: 32,
  });
  sphere("White nose chin", 1, [0.88, 0.6, 1.08], [0, 1.93, 1.98], WHITE, "paint", {
    widthSegments: 48,
    heightSegments: 32,
  });
  sphere("Nose bumper", 0.13, [1.35, 1, 1.2], [0, 2.08, 3.16], RED, "paint");

  sphere("Canopy glass", 1, [0.86, 0.88, 1.45], [0, 2.74, 1.72], GLASS, "glass", {
    widthSegments: 56,
    heightSegments: 36,
  });
  torus(
    "Canopy rear frame",
    { radius: 0.9, tube: 0.055, sides: 14, segments: 64 },
    [0, 2.74, 1.45],
    RED,
    "paint",
    { scale: [0.95, 1, 1] }
  );
  torus(
    "Canopy front frame",
    { radius: 0.71, tube: 0.05, sides: 14, segments: 64 },
    [0, 2.74, 2.58],
    RED,
    "paint",
    { scale: [0.97, 1, 1] }
  );
  box("Canopy spine", [0.07, 0.06, 1.42], [0, 3.58, 1.98], RED, "paint", {
    rotation: [0.14, 0, 0],
  });

  // Black chevron vents on the roof behind the canopy.
  [0.34, 0.58, 0.82].forEach((z, row) => {
    const y = [3.835, 3.8, 3.755][row];
    [-1, 1].forEach((side) => {
      box(
        `Roof vent ${row + 1} ${side === 1 ? "R" : "L"}`,
        [0.34, 0.03, 0.07],
        [side * 0.14, y, z],
        BLACK,
        "matte",
        { rotation: [0, -side * 0.62, 0] }
      );
    });
  });

  // Antenna on the roof.
  sphere("Antenna base", 0.075, [1, 0.8, 1], [0.42, 3.76, 0.85], RED, "paint");
  cylinder(
    "Antenna mast",
    { radius: 0.018, height: 0.78, sides: 10 },
    [0.42, 4.13, 0.85],
    BLACK,
    "rubber",
    { rotation: [0, 0, 0.14] }
  );
  sphere("Antenna tip", 0.028, [1, 1, 1], [0.474, 4.52, 0.85], BLACK, "rubber");

  // Side windows, white panels and the star emblem on both flanks.
  [1, -1].forEach((side) => {
    const label = side === 1 ? "R" : "L";

    sphere(
      `Door window ${label}`,
      1,
      [0.1, 0.52, 0.78],
      [side * 0.92, 2.72, 0.75],
      GLASS,
      "glass",
      { widthSegments: 36, heightSegments: 24 }
    );
    torus(
      `Door window frame ${label}`,
      { radius: 0.56, tube: 0.038, sides: 10, segments: 48 },
      [side * 0.99, 2.72, 0.75],
      RED,
      "paint",
      { rotation: [0, side * (PI / 2), 0], scale: [1.42, 1, 1] }
    );
    sphere(
      `Lower door glass ${label}`,
      1,
      [0.07, 0.26, 0.68],
      [side * 0.95, 1.9, 0.78],
      GLASS,
      "glass",
      { widthSegments: 28, heightSegments: 18 }
    );

    sphere(
      `Rear white side panel ${label}`,
      1,
      [0.12, 0.64, 1.15],
      [side * 0.79, 2.2, -1.36],
      WHITE,
      "paint",
      { widthSegments: 36, heightSegments: 24 }
    );

    star(
      `Fuselage star ${label}`,
      { radius: 0.76, depth: 0.08, points: 5 },
      [side * 1.03, 2.74, -0.82],
      WHITE,
      { rotation: [0, side * (PI / 2), 0] }
    );
    torus(
      `Fuselage star ring ${label}`,
      { radius: 0.85, tube: 0.042, sides: 10, segments: 56 },
      [side * 1.01, 2.74, -0.82],
      WHITE,
      "paint",
      { rotation: [0, side * (PI / 2), 0] }
    );
  });

  // ------------------------------------------------------------------
  // Engine cowling, intakes, exhaust and rotor mast fairing.
  // ------------------------------------------------------------------
  box("Engine cowling", [1.12, 0.62, 1.55], [0, 3.82, -1.05], RED, "paint");
  sphere("Engine cowling roof", 1, [0.56, 0.2, 0.78], [0, 4.07, -1.05], RED, "paint", {
    widthSegments: 36,
    heightSegments: 20,
  });

  [1, -1].forEach((side) => {
    box(
      `Engine intake ${side === 1 ? "R" : "L"}`,
      [0.38, 0.28, 0.12],
      [side * 0.28, 3.88, -0.22],
      BLACK,
      "matte"
    );
  });
  box("Intake top trim", [1.0, 0.055, 0.13], [0, 4.06, -0.21], SILVER, "chrome");
  box("Intake bottom trim", [1.06, 0.055, 0.13], [0, 3.72, -0.21], SILVER, "chrome");
  box("Intake divider", [0.055, 0.34, 0.14], [0, 3.89, -0.2], SILVER, "chrome");

  cylinder(
    "Exhaust pipe",
    { radiusTop: 0.11, radiusBottom: 0.15, height: 0.88, sides: 22 },
    [0.62, 3.72, -1.52],
    STEEL,
    "metal",
    { rotation: [1.69, 0, 0] }
  );
  cylinder(
    "Exhaust opening",
    { radius: 0.105, height: 0.06, sides: 22 },
    [0.62, 3.64, -1.95],
    BLACK,
    "matte",
    { rotation: [1.69, 0, 0] }
  );

  cylinder(
    "Tail boom white band",
    { radiusTop: 0.29, radiusBottom: 0.335, height: 0.32, sides: 28 },
    [0, 2.875, -3.25],
    WHITE,
    "paint",
    { rotation: [-1.43, 0, 0] }
  );

  // ------------------------------------------------------------------
  // Tail boom, swept fin with stripes, and three-blade tail rotor.
  // ------------------------------------------------------------------
  cylinder(
    "Tail boom",
    { radiusTop: 0.16, radiusBottom: 0.38, height: 3.2, sides: 28 },
    [0, 2.95, -3.78],
    RED,
    "paint",
    { rotation: [-1.43, 0, 0] }
  );

  const finCentre = [0, 4.08, -5.36];
  const finTilt = -0.32;
  box("Tail fin", [0.16, 1.88, 0.72], finCentre, RED, "paint", {
    rotation: [finTilt, 0, 0],
  });
  [0.42, 0.6, 0.78].forEach((along, index) => {
    box(
      `Tail fin stripe ${index + 1}`,
      [0.2, 0.115, 0.76],
      [0, finCentre[1] + along * Math.cos(finTilt), finCentre[2] + along * Math.sin(finTilt)],
      WHITE,
      "paint",
      { rotation: [finTilt, 0, 0] }
    );
  });
  box("Tail fin leading edge", [0.18, 1.05, 0.3], [0, 3.82, -4.98], RED, "paint", {
    rotation: [-0.52, 0, 0],
  });

  const tailHub = [0.38, 4.05, -5.45];
  const tailRotorParts = [];
  cylinder(
    "Tail rotor hub",
    { radius: 0.12, height: 0.3, sides: 18 },
    tailHub,
    SILVER,
    "chrome",
    { rotation: [0, 0, -PI / 2] }
  );
  sphere("Tail rotor cap", 0.1, [0.55, 1, 1], [0.54, 4.05, -5.45], SILVER, "chrome");
  [0.45, 0.45 + (2 * PI) / 3, 0.45 + (4 * PI) / 3].forEach((angle, index) => {
    const up = Math.cos(angle);
    const back = Math.sin(angle);
    box(
      `Tail rotor blade ${index + 1}`,
      [0.055, 1.4, 0.17],
      tailHub,
      SILVER,
      "paint",
      { rotation: [angle, 0, 0] }
    );
    box(
      `Tail rotor blade tip ${index + 1}`,
      [0.07, 0.24, 0.18],
      [tailHub[0], tailHub[1] + up * 0.62, tailHub[2] + back * 0.62],
      RED,
      "paint",
      { rotation: [angle, 0, 0] }
    );
    tailRotorParts.push(`Tail rotor blade ${index + 1}`, `Tail rotor blade tip ${index + 1}`);
  });

  // ------------------------------------------------------------------
  // Main rotor: mast, swashplate, hub, grips and four bladed blades.
  // ------------------------------------------------------------------
  const mastZ = -0.78;
  cylinder(
    "Rotor mast",
    { radius: 0.2, height: 0.54, sides: 24 },
    [0, 4.32, mastZ],
    STEEL,
    "metal"
  );
  [
    [4.23, 0.33, 0.07],
    [4.35, 0.25, 0.07],
    [4.47, 0.3, 0.08],
  ].forEach(([y, radius, height], index) => {
    cylinder(
      `Mast flange ${index + 1}`,
      { radius, height, sides: 28 },
      [0, y, mastZ],
      SILVER,
      "chrome"
    );
  });
  torus(
    "Swashplate",
    { radius: 0.27, tube: 0.055, sides: 12, segments: 48 },
    [0, 4.24, mastZ],
    SILVER,
    "chrome",
    { rotation: [PI / 2, 0, 0] }
  );
  sphere("Rotor hub", 0.3, [1.35, 0.55, 1.35], [0, 4.63, mastZ], SILVER, "chrome");

  const hub = [0, 4.65, mastZ];
  const mainRotorParts = [];
  const bladeLength = 5.8;
  const bladeAngles = [0.32, 0.32 + PI / 2, 0.32 + PI, 0.32 + (3 * PI) / 2];
  bladeAngles.forEach((angle, index) => {
    const dx = Math.cos(angle);
    const dz = -Math.sin(angle);
    const bladePitch = 0.05;
    const bladeRotation = [bladePitch, angle, 0];

    box(
      `Main rotor blade ${index + 1}`,
      [bladeLength, 0.055, 0.34],
      [hub[0] + dx * (bladeLength / 2), hub[1], hub[2] + dz * (bladeLength / 2)],
      "#e2e5e8",
      "paint",
      { rotation: bladeRotation }
    );
    box(
      `Main rotor red tip ${index + 1}`,
      [0.5, 0.066, 0.35],
      [hub[0] + dx * 5.48, hub[1], hub[2] + dz * 5.48],
      RED,
      "paint",
      { rotation: bladeRotation }
    );
    box(
      `Main rotor white tip ${index + 1}`,
      [0.14, 0.072, 0.36],
      [hub[0] + dx * 5.72, hub[1], hub[2] + dz * 5.72],
      WHITE,
      "paint",
      { rotation: bladeRotation }
    );
    box(
      `Main rotor grip ${index + 1}`,
      [0.36, 0.11, 0.44],
      [hub[0] + dx * 0.44, hub[1], hub[2] + dz * 0.44],
      SILVER,
      "chrome",
      { rotation: [0, angle, 0] }
    );
    mainRotorParts.push(
      `Main rotor blade ${index + 1}`,
      `Main rotor red tip ${index + 1}`,
      `Main rotor white tip ${index + 1}`,
      `Main rotor grip ${index + 1}`
    );
  });

  return {
    name: "Rescue helicopter",
    summary:
      "Red rescue helicopter built from primitives: glazed cockpit, star emblem, engine intakes, tail rotor, skids and a four-blade main rotor.",
    nodes,
    animations: [
      {
        id: "main-rotor",
        name: "Main rotor",
        parts: mainRotorParts,
        pivot: hub,
        axis: "y",
        speed: 3,
      },
      {
        id: "tail-rotor",
        name: "Tail rotor",
        parts: tailRotorParts,
        pivot: tailHub,
        axis: "x",
        speed: 7.5,
      },
    ],
  };
}

/** Validated plan, ready for the scene command layer. */
export const HELICOPTER_PLAN = planFromSpec(buildHelicopterSpec());

/**
 * Outdoor playground assembled from primitives. Coordinates are metres: Y is
 * up, the playset faces +Z, and the concrete apron rests on y = 0. The layout
 * mirrors a neighbourhood park: a four-tower play structure with pyramid
 * roofs, an orange spiral tube slide, a green tube slide, two open slides,
 * a climbing dome, an arch net, a swing set, a roundabout, spring riders, a
 * teeter-totter and stepping pods.
 */
export function buildPlaygroundSpec() {
  const nodes = [];
  let seq = 0;

  const part = (mesh, name, params, center, options = {}) => {
    const full = { ...defaultsFor(mesh), ...params };
    const rotation = options.rotation || [0, 0, 0];
    const scale = options.scale || [1, 1, 1];
    const offset = rotate(
      localCentre(mesh, full).map((value, index) => value * scale[index]),
      rotation
    );
    seq += 1;
    nodes.push({
      id: `playground-${seq}`,
      parent: "",
      name,
      mesh,
      params: full,
      position: center.map((value, index) => round(value - offset[index])),
      rotation: rotation.map(round),
      scale,
      color: options.color || "#f2c230",
      material: options.material || "paint",
    });
  };

  const box = (name, [width, height, depth], center, color, material = "paint", options = {}) =>
    part("cube", name, { width, height, depth }, center, { ...options, color, material });

  const cylinder = (
    name,
    { radius, radiusTop, radiusBottom, height, sides = 16 },
    center,
    color,
    material = "paint",
    options = {}
  ) => {
    const top = radiusTop ?? radius;
    const bottom = radiusBottom ?? radius ?? top;
    part(
      "cylinder",
      name,
      { radiusTop: top, radiusBottom: bottom, height, radialSegments: sides },
      center,
      { ...options, color, material }
    );
  };

  const sphere = (name, radius, center, color, material = "paint", options = {}) => {
    const { widthSegments = 24, heightSegments = 16, ...rest } = options;
    part(
      "sphere",
      name,
      { radius, widthSegments, heightSegments },
      center,
      { ...rest, color, material }
    );
  };

  const cone = (name, { radius, height, sides = 32 }, center, color, material = "paint", options = {}) =>
    part("cone", name, { radius, height, radialSegments: sides }, center, {
      ...options,
      color,
      material,
    });

  const torus = (
    name,
    { radius, tube, sides = 12, segments = 48 },
    center,
    color,
    material = "paint",
    options = {}
  ) =>
    part(
      "torus",
      name,
      { radius, tube, radialSegments: sides, tubularSegments: segments },
      center,
      { ...options, color, material }
    );

  const star = (name, { radius, depth, points = 5 }, center, color, material = "paint", options = {}) =>
    part("star", name, { radius, depth, points }, center, {
      ...options,
      color,
      material,
    });

  const eulerFromQuaternion = (quaternion) => {
    const euler = new THREE.Euler().setFromQuaternion(quaternion, "XYZ");
    return [euler.x, euler.y, euler.z];
  };

  /** A round bar between two world points. */
  const rod = (name, a, b, radius, color, material = "paint", sides = 12, options = {}) => {
    const direction = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const length = direction.length();
    if (length < 1e-6) return;
    const quaternion = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      direction.clone().normalize()
    );
    const middle = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
    cylinder(name, { radius, height: length, sides }, middle, color, material, {
      ...options,
      rotation: eulerFromQuaternion(quaternion),
    });
  };

  /** A board between two world points; its local Z axis follows the line. */
  const boardAlong = (name, [width, height], a, b, color, material = "paint", extra = 0, options = {}) => {
    const direction = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const length = direction.length();
    if (length < 1e-6) return;
    const quaternion = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 0, 1),
      direction.clone().normalize()
    );
    const middle = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
    box(name, [width, height, length + extra], middle, color, material, {
      ...options,
      rotation: eulerFromQuaternion(quaternion),
    });
  };

  /** A ring whose opening faces the supplied normal direction. */
  const ringAt = (name, { radius, tube, sides = 10, segments = 36 }, center, normal, color, material = "paint") => {
    const direction = new THREE.Vector3(...normal);
    if (direction.lengthSq() < 1e-8) return;
    const quaternion = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 0, 1),
      direction.normalize()
    );
    torus(name, { radius, tube, sides, segments }, center, color, material, {
      rotation: eulerFromQuaternion(quaternion),
    });
  };

  /** Point on a line a → b at parameter t. */
  const along = (a, b, t) => [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];

  const PG = {
    concrete: "#dedacf",
    rubber: "#b9825c",
    red: "#d63a2f",
    orange: "#f07f2e",
    yellow: "#f2c230",
    green: "#3fa85a",
    lime: "#9bc94b",
    teal: "#2aa8a2",
    blue: "#3b83c5",
    sky: "#69b9e8",
    purple: "#7b52a1",
    navy: "#273746",
    steel: "#aab3ba",
    white: "#f4f1e8",
    cream: "#e9d8b4",
  };

  // The rubber safety surface starts at y = 0.18. Every play part is placed
  // from this height so the whole set sits on top of the pad.
  const base = 0.18;

  // ------------------------------------------------------------------
  // Rounded concrete apron and the soft rubber safety surface.
  // ------------------------------------------------------------------
  box("Concrete apron", [29, 0.08, 19.4], [0, 0.04, 0], PG.concrete, "matte");
  [
    [-11.9, -7.1],
    [11.9, -7.1],
    [-11.9, 7.1],
    [11.9, 7.1],
  ].forEach(([x, z], index) => {
    cylinder(
      `Concrete apron corner ${index + 1}`,
      { radius: 2.6, height: 0.08, sides: 36 },
      [x, 0.04, z],
      PG.concrete,
      "matte"
    );
  });
  box("Rubber safety surface", [25, 0.1, 16.4], [0, 0.13, 0], PG.rubber, "rubber");
  [
    [-10.1, -5.8],
    [10.1, -5.8],
    [-10.1, 5.8],
    [10.1, 5.8],
  ].forEach(([x, z], index) => {
    cylinder(
      `Safety surface corner ${index + 1}`,
      { radius: 2.4, height: 0.1, sides: 36 },
      [x, 0.13, z],
      PG.rubber,
      "rubber"
    );
  });

  // ------------------------------------------------------------------
  // Four-tower play structure with decks, guardrails and pyramid roofs.
  // ------------------------------------------------------------------
  const towers = [
    {
      key: "back-left",
      x: -2.5,
      z: -3.9,
      postHeight: 3.1,
      deckTop: 2.53,
      roof: { color: PG.red, height: 0.95 },
      deckColor: PG.yellow,
      panelColor: PG.blue,
    },
    {
      key: "back-right",
      x: 2.5,
      z: -3.9,
      postHeight: 3.1,
      deckTop: 2.53,
      roof: { color: PG.blue, height: 0.95 },
      deckColor: PG.orange,
      panelColor: PG.yellow,
    },
    {
      key: "front-left",
      x: -2.5,
      z: -1.25,
      postHeight: 2.35,
      deckTop: 1.93,
      roof: { color: PG.orange, height: 0.85 },
      deckColor: PG.teal,
      panelColor: PG.red,
    },
    {
      key: "front-right",
      x: 2.5,
      z: -1.25,
      postHeight: 2.35,
      deckTop: 1.93,
      roof: { color: PG.purple, height: 0.85 },
      deckColor: PG.green,
      panelColor: PG.purple,
    },
  ];
  const postColors = [PG.yellow, PG.red, PG.blue, PG.green];
  let postIndex = 0;

  towers.forEach((tower) => {
    const { key, x, z, postHeight, deckTop } = tower;
    const roofBase = base + postHeight;

    [-1, 1].forEach((sx) => {
      [-1, 1].forEach((sz) => {
        cylinder(
          `Tower post ${key} ${sx < 0 ? "L" : "R"}${sz < 0 ? "B" : "F"}`,
          { radius: 0.105, height: postHeight, sides: 12 },
          [x + sx * 0.92, base + postHeight / 2, z + sz * 0.92],
          postColors[postIndex % postColors.length]
        );
        postIndex += 1;
      });
    });

    box(`Tower deck ${key}`, [2.15, 0.16, 2.15], [x, deckTop - 0.08, z], tower.deckColor);
    box(`Tower floor ${key}`, [1.88, 0.04, 1.88], [x, deckTop + 0.02, z], PG.cream, "matte");

    cone(
      `Tower roof ${key}`,
      { radius: 1.55, height: tower.roof.height, sides: 4 },
      [x, roofBase + tower.roof.height / 2, z],
      tower.roof.color,
      "paint",
      { rotation: [0, PI / 4, 0] }
    );
    sphere(
      `Tower roof cap ${key}`,
      0.11,
      [x, roofBase + tower.roof.height + 0.05, z],
      PG.yellow
    );

    const railY = deckTop + 0.62;
    const side = x < 0 ? -1 : 1;
    const edge = z < 0 ? -1 : 1;
    rod(
      `Tower guardrail ${key} side`,
      [x + side * 0.92, railY, z - 0.92],
      [x + side * 0.92, railY, z + 0.92],
      0.055,
      PG.yellow
    );
    rod(
      `Tower guardrail ${key} edge`,
      [x - 0.92, railY, z + edge * 0.92],
      [x + 0.92, railY, z + edge * 0.92],
      0.055,
      PG.yellow
    );

    box(
      `Tower panel ${key}`,
      [1.52, 0.5, 0.09],
      [x, deckTop - 0.41, z + 0.955],
      tower.panelColor
    );
  });

  star(
    "Tower star badge",
    { radius: 0.22, depth: 0.06, points: 5 },
    [2.5, 1.52, -1.25 + 1.0],
    PG.white
  );

  // Front landing and the high bridge that joins the two back towers.
  box("Landing deck", [3.0, 0.16, 2.15], [0, 1.93 - 0.08, -1.25], PG.yellow);
  box("Landing floor", [2.75, 0.04, 1.9], [0, 1.95, -1.25], PG.cream, "matte");
  box("Back bridge deck", [3.0, 0.14, 1.5], [0, 2.53 - 0.08, -3.9], PG.yellow);
  box("Back bridge floor", [2.75, 0.04, 1.3], [0, 2.51, -3.9], PG.cream, "matte");

  // Four entry steps and their handrails.
  const stairX = -0.8;
  for (let step = 1; step <= 4; step += 1) {
    const top = base + 1.4 - (step - 1) * 0.35;
    const height = top - base;
    box(
      `Entry step ${step}`,
      [1.0, height, 0.42],
      [stairX, base + height / 2, 0.035 + (step - 1) * 0.42],
      PG.yellow
    );
  }
  [-1, 1].forEach((side) => {
    const x = stairX + side * 0.56;
    const label = side < 0 ? "L" : "R";
    rod(`Stair handrail ${label}`, [x, 2.2, -0.1], [x, 0.9, 1.5], 0.055, PG.teal);
    cylinder(
      `Stair handrail post ${label}`,
      { radius: 0.05, height: 0.72, sides: 10 },
      [x, base + 0.36, 1.5],
      PG.teal,
      "metal"
    );
  });

  // ------------------------------------------------------------------
  // Orange spiral tube slide on the left of the back-left tower.
  // ------------------------------------------------------------------
  const spiralX = -5.4;
  const spiralZ = -3.9;
  const spiralRadius = 1.15;
  const spiralTube = 0.38;
  const spiralY = base + 2.53 + 0.04 + 0.38;
  [0, 1, 2].forEach((index) => {
    torus(
      `Spiral slide coil ${index + 1}`,
      { radius: spiralRadius, tube: spiralTube, sides: 14, segments: 56 },
      [spiralX, spiralY - index * 0.6, spiralZ],
      PG.orange,
      "plastic",
      { rotation: [PI / 2, 0, 0] }
    );
  });
  cylinder(
    "Spiral slide pole",
    { radius: 0.16, height: 1.72, sides: 18 },
    [spiralX, base + 0.86, spiralZ],
    PG.steel,
    "metal"
  );
  sphere("Spiral slide pole cap", 0.2, [spiralX, base + 1.84, spiralZ], PG.yellow);
  rod(
    "Spiral slide entry chute",
    [-3.55, spiralY, spiralZ],
    [-4.35, spiralY, spiralZ],
    spiralTube,
    PG.orange,
    "plastic",
    20
  );
  ringAt(
    "Spiral slide entry ring",
    { radius: 0.36, tube: 0.09 },
    [-3.47, spiralY, spiralZ],
    [-1, 0, 0],
    PG.sky
  );
  rod(
    "Spiral slide exit chute",
    [spiralX, spiralY - 1.2, spiralZ + 1.45],
    [-5.15, 0.98, -1.05],
    spiralTube,
    PG.orange,
    "plastic",
    20
  );
  ringAt(
    "Spiral slide exit ring",
    { radius: 0.34, tube: 0.09 },
    [-5.15, 0.98, -1.05],
    [0.25, -0.77, 1.4],
    PG.yellow
  );

  // ------------------------------------------------------------------
  // Green tube slide that curls away from the front-right tower.
  // ------------------------------------------------------------------
  const tubePoints = [
    [3.55, 2.35, -1.25],
    [4.7, 2.28, -1.05],
    [5.7, 1.92, -0.3],
    [6.2, 1.4, 0.95],
    [6.15, 0.9, 2.35],
  ];
  for (let index = 0; index < tubePoints.length - 1; index += 1) {
    rod(
      `Green tube slide segment ${index + 1}`,
      tubePoints[index],
      tubePoints[index + 1],
      0.36,
      PG.green,
      "plastic",
      20
    );
  }
  [1, 2, 3].forEach((index) => {
    sphere(`Green tube slide joint ${index}`, 0.4, tubePoints[index], PG.green, "plastic");
  });
  ringAt(
    "Green tube slide entry ring",
    { radius: 0.35, tube: 0.08 },
    tubePoints[0],
    [tubePoints[1][0] - tubePoints[0][0], tubePoints[1][1] - tubePoints[0][1], tubePoints[1][2] - tubePoints[0][2]],
    PG.yellow
  );
  ringAt(
    "Green tube slide exit ring",
    { radius: 0.34, tube: 0.08 },
    tubePoints[4],
    [tubePoints[4][0] - tubePoints[3][0], tubePoints[4][1] - tubePoints[3][1], tubePoints[4][2] - tubePoints[3][2]],
    PG.yellow
  );
  [2, 3].forEach((index, support) => {
    const [x, y, z] = tubePoints[index];
    const height = y - 0.36 - base;
    cylinder(
      `Green tube slide support ${support + 1}`,
      { radius: 0.09, height, sides: 12 },
      [x, base + height / 2, z],
      PG.yellow,
      "metal"
    );
  });

  // ------------------------------------------------------------------
  // Two open slides: a wide green slide and a shorter blue one.
  // ------------------------------------------------------------------
  const addOpenSlide = (label, start, end, segments, width, color, railColor, lipColor) => {
    for (let index = 0; index < segments; index += 1) {
      const a = along(start, end, index / segments);
      const b = along(start, end, (index + 1) / segments);
      boardAlong(`${label} bed ${index + 1}`, [width, 0.12], a, b, color, "plastic", 0.07);
    }
    [-1, 1].forEach((side) => {
      const offset = (side * (width / 2 + 0.03));
      rod(
        `${label} rail ${side < 0 ? "L" : "R"}`,
        [start[0] + offset, start[1] + 0.07, start[2]],
        [end[0] + offset, end[1] + 0.07, end[2]],
        0.07,
        railColor,
        "plastic",
        12
      );
    });
    [0.36, 0.72].forEach((t, index) => {
      const point = along(start, end, t);
      const height = point[1] - 0.1 - base;
      if (height <= 0.05) return;
      cylinder(
        `${label} support ${index + 1}`,
        { radius: 0.085, height, sides: 12 },
        [point[0], base + height / 2, point[2]],
        PG.yellow,
        "metal"
      );
    });
    const direction = new THREE.Vector3(
      end[0] - start[0],
      end[1] - start[1],
      end[2] - start[2]
    ).normalize();
    const lipCenter = [
      end[0] + direction.x * 0.12,
      end[1] + direction.y * 0.12,
      end[2] + direction.z * 0.12,
    ];
    const quaternion = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 0, 1),
      direction
    );
    box(`${label} lip`, [width + 0.08, 0.14, 0.3], lipCenter, lipColor, "plastic", {
      rotation: eulerFromQuaternion(quaternion),
    });
  };

  addOpenSlide(
    "Big green slide",
    [-2.85, 1.99, -0.05],
    [-4.35, 0.62, 4.05],
    4,
    1.0,
    PG.green,
    PG.lime,
    PG.yellow
  );
  addOpenSlide(
    "Small blue slide",
    [0.85, 1.99, -0.05],
    [1.05, 0.62, 2.5],
    3,
    0.82,
    PG.blue,
    PG.yellow,
    PG.orange
  );

  // ------------------------------------------------------------------
  // Arch net in the foreground: six green frame bars, joints and four ropes.
  // ------------------------------------------------------------------
  const archX = 2.6;
  const archZ = 6.35;
  const archSpan = 2.6;
  const archRise = 2.15;
  const archPoints = [];
  for (let index = 0; index <= 6; index += 1) {
    const angle = (Math.PI * index) / 6;
    archPoints.push([
      archX + archSpan * Math.cos(angle),
      base + 0.03 + archRise * Math.sin(angle),
      archZ,
    ]);
  }
  for (let index = 0; index < 6; index += 1) {
    rod(
      `Arch net frame ${index + 1}`,
      archPoints[index],
      archPoints[index + 1],
      0.075,
      PG.green,
      "plastic",
      12
    );
  }
  for (let index = 1; index <= 5; index += 1) {
    sphere(`Arch net joint ${index}`, 0.1, archPoints[index], PG.green, "plastic");
  }
  rod("Arch net rope 1", [archX - 2.2, base + 0.28, archZ], [archX + 2.2, base + 0.28, archZ], 0.032, PG.red, "matte", 8);
  rod("Arch net rope 2", [archX - 1.95, base + 1.15, archZ], [archX + 1.95, base + 1.15, archZ], 0.032, PG.yellow, "matte", 8);
  rod("Arch net rope 3", [archX - 2.05, base + 0.35, archZ], [archX + 1.3, base + 1.72, archZ], 0.032, PG.red, "matte", 8);
  rod("Arch net rope 4", [archX + 2.05, base + 0.35, archZ], [archX - 1.3, base + 1.72, archZ], 0.032, PG.yellow, "matte", 8);

  // ------------------------------------------------------------------
  // Climbing dome: three upright rings, three hoops and four clamps.
  // ------------------------------------------------------------------
  const domeX = -8.2;
  const domeZ = 4.9;
  const domeRadius = 1.35;
  const domeTube = 0.075;
  const domeY = base + domeRadius + domeTube;
  [PG.teal, PG.green, PG.blue].forEach((color, index) => {
    torus(
      `Climbing dome ring ${index + 1}`,
      { radius: domeRadius, tube: domeTube, sides: 10, segments: 48 },
      [domeX, domeY, domeZ],
      color,
      "metal",
      { rotation: [0, (index * PI) / 3, 0] }
    );
  });
  torus(
    "Climbing dome hoop 1",
    { radius: domeRadius, tube: 0.06, sides: 10, segments: 48 },
    [domeX, domeY, domeZ],
    PG.yellow,
    "metal",
    { rotation: [PI / 2, 0, 0] }
  );
  torus(
    "Climbing dome hoop 2",
    { radius: 1.15, tube: 0.055, sides: 10, segments: 48 },
    [domeX, 2.25, domeZ],
    PG.orange,
    "metal",
    { rotation: [PI / 2, 0, 0] }
  );
  torus(
    "Climbing dome hoop 3",
    { radius: 1.18, tube: 0.055, sides: 10, segments: 48 },
    [domeX, 0.95, domeZ],
    PG.red,
    "metal",
    { rotation: [PI / 2, 0, 0] }
  );
  [45, 135, 225, 315].forEach((degrees, index) => {
    const angle = (degrees * Math.PI) / 180;
    sphere(
      `Climbing dome clamp ${index + 1}`,
      0.12,
      [domeX + domeRadius * Math.cos(angle), domeY, domeZ + domeRadius * Math.sin(angle)],
      PG.white
    );
  });

  // ------------------------------------------------------------------
  // Double A-frame swing set with three seats. Each seat and its two chains
  // share one swing pivot, so the seats arc through the frame.
  // ------------------------------------------------------------------
  const swingX = 8.8;
  const swingTop = 3.3;
  rod("Swing set top bar", [swingX, swingTop, -1.2], [swingX, swingTop, 4.9], 0.1, PG.red, "metal", 16);
  [-1.05, 4.75].forEach((z, index) => {
    const label = index === 0 ? "rear" : "front";
    [-1, 1].forEach((side) => {
      rod(
        `Swing frame ${label} leg ${side < 0 ? "L" : "R"}`,
        [swingX, swingTop - 0.02, z],
        [swingX + side * 1.1, base + 0.14, z],
        0.085,
        PG.red,
        "metal",
        14
      );
      sphere(
        `Swing frame ${label} foot ${side < 0 ? "L" : "R"}`,
        0.14,
        [swingX + side * 1.1, base + 0.14, z],
        PG.yellow
      );
    });
    sphere(`Swing frame ${label} cap`, 0.16, [swingX, swingTop, z], PG.yellow);
  });
  const swingZ = [0.0, 1.85, 3.7];
  const swingSeatColors = [PG.red, PG.yellow, PG.blue];
  swingZ.forEach((z, index) => {
    const number = index + 1;
    [-1, 1].forEach((side) => {
      cylinder(
        `Swing ${number} chain ${side < 0 ? "L" : "R"}`,
        { radius: 0.035, height: 2.12, sides: 10 },
        [swingX + side * 0.43, 2.16, z],
        PG.steel,
        "metal"
      );
    });
    box(
      `Swing ${number} seat`,
      [1.02, 0.09, 0.38],
      [swingX, 1.05, z],
      swingSeatColors[index],
      "rubber"
    );
  });

  // ------------------------------------------------------------------
  // Roundabout with a raised deck, hub and four grab rails.
  // ------------------------------------------------------------------
  const roundX = -8.7;
  const roundZ = -4.7;
  cylinder(
    "Roundabout platform",
    { radius: 1.65, height: 0.16, sides: 36 },
    [roundX, base + 0.08, roundZ],
    PG.teal,
    "paint"
  );
  cylinder(
    "Roundabout deck",
    { radius: 1.45, height: 0.06, sides: 36 },
    [roundX, base + 0.19, roundZ],
    PG.yellow,
    "rubber"
  );
  cylinder(
    "Roundabout hub",
    { radius: 0.25, height: 0.95, sides: 20 },
    [roundX, base + 0.22 + 0.475, roundZ],
    PG.red,
    "metal"
  );
  sphere("Roundabout cap", 0.2, [roundX, base + 1.3, roundZ], PG.yellow, "paint");
  const railHalf = 0.88;
  const railY = base + 1.1;
  [
    [-railHalf, -railHalf],
    [railHalf, -railHalf],
    [railHalf, railHalf],
    [-railHalf, railHalf],
  ].forEach(([dx, dz], index) => {
    cylinder(
      `Roundabout post ${index + 1}`,
      { radius: 0.06, height: 0.92, sides: 10 },
      [roundX + dx, base + 0.22 + 0.46, roundZ + dz],
      PG.red,
      "metal"
    );
  });
  rod("Roundabout rail 1", [roundX - railHalf, railY, roundZ - railHalf], [roundX + railHalf, railY, roundZ - railHalf], 0.065, PG.blue, "plastic");
  rod("Roundabout rail 2", [roundX + railHalf, railY, roundZ - railHalf], [roundX + railHalf, railY, roundZ + railHalf], 0.065, PG.blue, "plastic");
  rod("Roundabout rail 3", [roundX + railHalf, railY, roundZ + railHalf], [roundX - railHalf, railY, roundZ + railHalf], 0.065, PG.blue, "plastic");
  rod("Roundabout rail 4", [roundX - railHalf, railY, roundZ + railHalf], [roundX - railHalf, railY, roundZ - railHalf], 0.065, PG.blue, "plastic");

  // ------------------------------------------------------------------
  // Two spring riders: a coil base, a rounded body, head, ears and handle.
  // ------------------------------------------------------------------
  const riders = [
    { x: -2.75, z: 5.75, body: PG.green, seat: PG.orange, base: PG.red, phase: 0 },
    { x: -1.15, z: 6.65, body: PG.yellow, seat: PG.blue, base: PG.teal, phase: 2.2 },
  ];
  riders.forEach((rider, index) => {
    const { x, z, body, seat } = rider;
    const number = index + 1;
    cylinder(
      `Spring rider ${number} base`,
      { radius: 0.3, height: 0.12, sides: 20 },
      [x, base + 0.06, z],
      rider.base,
      "metal"
    );
    [0.25, 0.4].forEach((height, coil) => {
      torus(
        `Spring rider ${number} coil ${coil + 1}`,
        { radius: 0.17, tube: 0.045, sides: 8, segments: 24 },
        [x, base + height, z],
        PG.steel,
        "chrome",
        { rotation: [PI / 2, 0, 0] }
      );
    });
    part(
      "capsule",
      `Spring rider ${number} body`,
      { radius: 0.23, length: 0.42, capSegments: 8, radialSegments: 20 },
      [x, base + 1.04, z],
      { color: body, material: "plastic" }
    );
    box(`Spring rider ${number} seat`, [0.46, 0.08, 0.62], [x, base + 1.5, z - 0.05], seat, "rubber");
    sphere(
      `Spring rider ${number} head`,
      0.2,
      [x, base + 1.7, z + 0.2],
      body,
      "plastic",
      { widthSegments: 24, heightSegments: 16 }
    );
    [-1, 1].forEach((side) => {
      sphere(
        `Spring rider ${number} ear ${side < 0 ? "L" : "R"}`,
        0.085,
        [x + side * 0.13, base + 1.92, z + 0.16],
        body,
        "plastic"
      );
    });
    cylinder(
      `Spring rider ${number} handle`,
      { radius: 0.035, height: 0.62, sides: 10 },
      [x, base + 1.58, z + 0.42],
      PG.navy,
      "rubber",
      { rotation: [0, 0, PI / 2] }
    );
  });

  // ------------------------------------------------------------------
  // Teeter-totter: fixed base and pivot, with a rocking beam and two seats.
  // ------------------------------------------------------------------
  const teeterX = -8.8;
  const teeterZ = 0.0;
  cylinder(
    "Teeter base",
    { radius: 0.42, height: 0.12, sides: 24 },
    [teeterX, base + 0.06, teeterZ],
    PG.red,
    "metal"
  );
  cylinder(
    "Teeter post",
    { radius: 0.16, height: 0.5, sides: 18 },
    [teeterX, base + 0.37, teeterZ],
    PG.red,
    "metal"
  );
  sphere("Teeter pivot", 0.18, [teeterX, base + 0.66, teeterZ], PG.yellow, "metal");
  box("Teeter beam", [3.4, 0.12, 0.46], [teeterX, base + 0.72, teeterZ], PG.teal);
  [-1, 1].forEach((side) => {
    const label = side < 0 ? "L" : "R";
    box(
      `Teeter seat ${label}`,
      [0.55, 0.08, 0.5],
      [teeterX + side * 1.38, base + 0.77, teeterZ],
      side < 0 ? PG.red : PG.blue,
      "rubber"
    );
    cylinder(
      `Teeter handle ${label}`,
      { radius: 0.04, height: 0.4, sides: 10 },
      [teeterX + side * 0.98, base + 0.94, teeterZ],
      PG.yellow,
      "metal"
    );
  });

  // ------------------------------------------------------------------
  // Colourful stepping pods near the swing set and arch net.
  // ------------------------------------------------------------------
  [
    [6.1, 5.0, 0.3, PG.yellow],
    [6.95, 5.7, 0.34, PG.blue],
    [7.8, 5.15, 0.28, PG.red],
    [7.45, 6.45, 0.32, PG.green],
    [6.3, 6.55, 0.27, PG.purple],
  ].forEach(([x, z, radius, color], index) => {
    cylinder(
      `Stepping pod ${index + 1}`,
      { radius, height: 0.12, sides: 24 },
      [x, base + 0.06, z],
      color,
      "rubber"
    );
  });

  const roundaboutParts = [
    "Roundabout platform",
    "Roundabout deck",
    "Roundabout hub",
    "Roundabout cap",
    ...[1, 2, 3, 4].map((number) => `Roundabout post ${number}`),
    ...[1, 2, 3, 4].map((number) => `Roundabout rail ${number}`),
  ];

  return {
    name: "Playground",
    summary:
      "Outdoor playground built from primitives: a four-tower play structure with pyramid roofs, an orange spiral tube slide, a green tube slide, two open slides, a climbing dome, an arch net, a swing set, a roundabout, spring riders and a teeter-totter.",
    nodes,
    animations: [
      {
        id: "roundabout-spin",
        name: "Roundabout",
        parts: roundaboutParts,
        pivot: [roundX, 0.34, roundZ],
        axis: "y",
        speed: 0.9,
      },
      ...[0, 1, 2].map((index) => ({
        id: `swing-${index + 1}`,
        name: `Swing ${index + 1}`,
        parts: [
          `Swing ${index + 1} chain L`,
          `Swing ${index + 1} chain R`,
          `Swing ${index + 1} seat`,
        ],
        pivot: [swingX, swingTop, swingZ[index]],
        type: "swing",
        axis: "x",
        angle: 0.42,
        period: 2.8,
        phase: (index * 2 * PI) / 3,
      })),
      ...[0, 1].map((index) => ({
        id: `spring-rider-${index + 1}`,
        name: `Spring rider ${index + 1}`,
        parts: [
          `Spring rider ${index + 1} body`,
          `Spring rider ${index + 1} seat`,
          `Spring rider ${index + 1} head`,
          `Spring rider ${index + 1} ear L`,
          `Spring rider ${index + 1} ear R`,
          `Spring rider ${index + 1} handle`,
        ],
        pivot: [riders[index].x, 0.63, riders[index].z],
        type: "swing",
        axis: "x",
        angle: 0.17,
        period: 2.1,
        phase: riders[index].phase,
      })),
      {
        id: "teeter-rock",
        name: "Teeter-totter",
        parts: [
          "Teeter beam",
          "Teeter seat L",
          "Teeter seat R",
          "Teeter handle L",
          "Teeter handle R",
        ],
        pivot: [teeterX, 0.8, teeterZ],
        type: "swing",
        axis: "z",
        angle: 0.2,
        period: 2.4,
        phase: 0,
      },
    ],
  };
}

/** Validated plan for the playground template. */
export const PLAYGROUND_PLAN = planFromSpec(buildPlaygroundSpec());

export const STUDIO_TEMPLATES = [
  {
    key: "helicopter",
    name: "Rescue helicopter",
    description: `${HELICOPTER_PLAN.nodes.length} editable parts`,
    plan: HELICOPTER_PLAN,
  },
  {
    key: "playground",
    name: "Playground",
    description: `${PLAYGROUND_PLAN.nodes.length} editable parts`,
    plan: PLAYGROUND_PLAN,
  },
];

export default STUDIO_TEMPLATES;
