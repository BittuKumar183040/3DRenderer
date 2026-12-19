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

export const STUDIO_TEMPLATES = [
  {
    key: "helicopter",
    name: "Rescue helicopter",
    description: `${HELICOPTER_PLAN.nodes.length} editable parts`,
    plan: HELICOPTER_PLAN,
  },
];

export default STUDIO_TEMPLATES;
