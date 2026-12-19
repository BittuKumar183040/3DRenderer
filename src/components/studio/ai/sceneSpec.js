/**
 * Scene spec — the single portable contract between a language model and the
 * studio scene.
 *
 * This file deliberately has no imports (no React, no three, no DOM) so it can
 * be shared by the browser and a serverless function, and moved into a backend
 * later without changes. It owns:
 *
 *   SCENE_SPEC_SCHEMA  — the responseSchema handed to Gemini
 *   SCENE_SYSTEM_PROMPT — the instructions that go with that schema
 *   parseSceneSpec     — text/JSON → plain object
 *   planFromSpec       — plain object → validated, clamped build plan
 *   planToSummary      — one-line human summary of a plan
 *   planToCommands     — plan → scene commands for the command layer
 *
 * A plan is flat: every node names its parent, positions are relative to the
 * parent, Y is up and each mesh rests on its own local ground (y = 0).
 */

/** Mesh keys the studio can build. Mirrors PRIMITIVES in ../primitives.js. */
export const MESH_KEYS = [
  "cube",
  "sphere",
  "cylinder",
  "cone",
  "capsule",
  "torus",
  "knot",
  "star",
  "plane",
];

/** Common names a model uses for the same primitive. */
export const MESH_ALIASES = {
  box: "cube",
  block: "cube",
  cuboid: "cube",
  ball: "sphere",
  globe: "sphere",
  donut: "torus",
  ring: "torus",
  disc: "plane",
  disk: "plane",
  floor: "plane",
  ground: "plane",
  column: "cylinder",
  pillar: "cylinder",
  tube: "cylinder",
  pyramid: "cone",
  pill: "capsule",
  rope: "knot",
  asterisk: "star",
};

/** Allow glass surfaces in a plan. */
export const GLASS_MATERIAL = {
  roughness: 0.05,
  metalness: 0.1,
  transparent: true,
  opacity: 0.72,
};

/** Per-mesh parameters, their default and the range they are clamped to. */
export const MESH_PARAMS = {
  cube: {
    width: { value: 1.4, min: 0.05, max: 500 },
    height: { value: 1.4, min: 0.05, max: 500 },
    depth: { value: 1.4, min: 0.05, max: 500 },
  },
  sphere: {
    radius: { value: 0.8, min: 0.05, max: 250 },
    widthSegments: { value: 32, min: 3, max: 96, integer: true },
    heightSegments: { value: 24, min: 2, max: 64, integer: true },
  },
  cylinder: {
    radiusTop: { value: 0.7, min: 0, max: 250 },
    radiusBottom: { value: 0.7, min: 0, max: 250 },
    height: { value: 1.8, min: 0.05, max: 500 },
    radialSegments: { value: 32, min: 3, max: 128, integer: true },
  },
  cone: {
    radius: { value: 0.8, min: 0.01, max: 250 },
    height: { value: 1.8, min: 0.05, max: 500 },
    radialSegments: { value: 32, min: 3, max: 128, integer: true },
  },
  capsule: {
    radius: { value: 0.5, min: 0.05, max: 250 },
    length: { value: 1, min: 0.05, max: 500 },
    capSegments: { value: 8, min: 1, max: 32, integer: true },
    radialSegments: { value: 20, min: 4, max: 64, integer: true },
  },
  torus: {
    radius: { value: 0.8, min: 0.05, max: 250 },
    tube: { value: 0.28, min: 0.01, max: 200 },
    radialSegments: { value: 18, min: 3, max: 64, integer: true },
    tubularSegments: { value: 48, min: 8, max: 256, integer: true },
  },
  knot: {
    radius: { value: 0.7, min: 0.05, max: 250 },
    tube: { value: 0.22, min: 0.01, max: 200 },
    p: { value: 2, min: 1, max: 12, integer: true },
    q: { value: 3, min: 1, max: 12, integer: true },
  },
  star: {
    radius: { value: 0.7, min: 0.05, max: 250 },
    depth: { value: 0.12, min: 0.01, max: 50 },
    points: { value: 5, min: 3, max: 12, integer: true },
  },
  plane: {
    width: { value: 2.2, min: 0.05, max: 500 },
    height: { value: 2.2, min: 0.05, max: 500 },
    widthSegments: { value: 1, min: 1, max: 64, integer: true },
    heightSegments: { value: 1, min: 1, max: 64, integer: true },
  },
};

/** Material presets, applied to the standard material of each mesh. */
export const MATERIALS = {
  plastic: { roughness: 0.45, metalness: 0.05 },
  matte: { roughness: 0.9, metalness: 0.0 },
  metal: { roughness: 0.3, metalness: 0.55 },
  paint: { roughness: 0.18, metalness: 0.22 },
  chrome: { roughness: 0.16, metalness: 0.45 },
  rubber: { roughness: 0.92, metalness: 0.0 },
  glass: GLASS_MATERIAL,
};

/** Used when a node has no usable colour, so scenes are not all one shade. */
export const DEFAULT_COLORS = [
  "#b4aee6",
  "#8fb8e8",
  "#7fd1b9",
  "#e8a87c",
  "#d98cb3",
  "#9fb3c8",
];

export const MAX_NODES = 200;
export const MAX_DEPTH = 6;
export const SPIN_AXES = ["x", "y", "z"];
const MAX_POSITION = 500;
const MAX_SCALE = 50;
const MIN_SCALE = 0.01;
const MAX_SPIN_SPEED = 30;
const MAX_SWING_ANGLE = Math.PI / 2;
const MAX_SWING_PERIOD = 30;

const PARAM_SCHEMA = {
  type: "object",
  description:
    "Dimensions for the chosen mesh. Only pass fields that belong to that mesh; everything is in metres.",
  properties: {
    width: { type: "number" },
    height: { type: "number" },
    depth: { type: "number" },
    radius: { type: "number" },
    radiusTop: { type: "number" },
    radiusBottom: { type: "number" },
    length: { type: "number" },
    tube: { type: "number" },
    capSegments: { type: "integer" },
    radialSegments: { type: "integer" },
    tubularSegments: { type: "integer" },
    widthSegments: { type: "integer" },
    heightSegments: { type: "integer" },
    points: { type: "integer" },
    p: { type: "integer" },
    q: { type: "integer" },
  },
};

/** Gemini responseSchema: one flat node per mesh, parents by id. */
export const SCENE_SPEC_SCHEMA = {
  type: "object",
  properties: {
    name: {
      type: "string",
      description: "Short name for the whole object, e.g. 'Staircase'.",
    },
    summary: {
      type: "string",
      description: "One sentence describing what was built.",
    },
    nodes: {
      type: "array",
      description: "Every mesh in the object, one entry per mesh.",
      items: {
        type: "object",
        properties: {
          id: {
            type: "string",
            description: "Unique id inside this plan, e.g. 'step-1'.",
          },
          parent: {
            type: "string",
            description:
              "Id of the parent node, or an empty string for a top-level mesh.",
          },
          name: { type: "string", description: "Name of this mesh." },
          mesh: { type: "string", enum: MESH_KEYS },
          params: PARAM_SCHEMA,
          position: {
            type: "array",
            description:
              "Local position [x, y, z] in metres, relative to the parent.",
            items: { type: "number" },
          },
          rotation: {
            type: "array",
            description: "Local rotation [x, y, z] in radians.",
            items: { type: "number" },
          },
          scale: {
            type: "array",
            description: "Local scale [x, y, z]; defaults to 1.",
            items: { type: "number" },
          },
          color: {
            type: "string",
            description: "Hex colour such as '#c9a227'.",
          },
          material: {
            type: "string",
            enum: ["plastic", "matte", "metal", "paint", "chrome", "rubber", "glass"],
          },
        },
        required: ["id", "mesh"],
        propertyOrdering: [
          "id",
          "parent",
          "name",
          "mesh",
          "params",
          "position",
          "rotation",
          "scale",
          "color",
          "material",
        ],
      },
    },
  },
  required: ["name", "nodes"],
  propertyOrdering: ["name", "summary", "nodes"],
};

export const SCENE_SYSTEM_PROMPT = `You build 3D objects for a browser modeling studio.

Reply with JSON that matches the schema exactly. Rules:
- Every mesh is one node. A staircase is 6 cube nodes, not one "staircase" mesh.
- "mesh" must be one of: ${MESH_KEYS.join(", ")}.
- Units are metres, Y is up, and every mesh rests on its own local ground plane (y = 0), so build upwards from y = 0.
- Positions are LOCAL to the parent node. Top-level nodes sit on the 3D cursor; do not guess world coordinates.
- Use "parent" only when one mesh should carry others (a turntable, a wheel on a car). Cycles and nesting deeper than ${MAX_DEPTH} levels are rejected.
- Use "params" only for the fields that mesh supports:
  cube width/height/depth; sphere radius/widthSegments/heightSegments;
  cylinder radiusTop/radiusBottom/height/radialSegments; cone radius/height/radialSegments;
  capsule radius/length/capSegments/radialSegments; torus radius/tube/radialSegments/tubularSegments;
  knot radius/tube/p/q; star radius/depth/points; plane width/height/widthSegments/heightSegments.
- Keep dimensions realistic for the request (a step is roughly 1.2 wide, 0.18 high, 0.35 deep).
- Give each mesh a clear name, a hex colour, and a material of plastic, matte, metal, paint, chrome, rubber or glass (transparent windows and lenses).
- Build at most ${MAX_NODES} meshes. Prefer fewer, better-proportioned parts.
- Never return prose, comments or markdown outside the JSON object.`;

const isObject = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const num = (raw, fallback = 0) => {
  const value = typeof raw === "string" ? Number(raw) : raw;
  return Number.isFinite(value) ? value : fallback;
};

const vec3 = (raw, fallback, { min = -MAX_POSITION, max = MAX_POSITION } = {}) => {
  const source = Array.isArray(raw) ? raw : [];
  return [0, 1, 2].map((index) =>
    clamp(num(source[index], fallback[index] ?? 0), min, max)
  );
};

/** Expands #abc to #aabbcc and rejects anything that is not a hex colour. */
export function normalizeColor(raw, index = 0) {
  const value = typeof raw === "string" ? raw.trim().toLowerCase() : "";
  if (/^#[0-9a-f]{6}$/.test(value)) return value;
  if (/^#[0-9a-f]{3}$/.test(value)) {
    return `#${value[1]}${value[1]}${value[2]}${value[2]}${value[3]}${value[3]}`;
  }
  return DEFAULT_COLORS[index % DEFAULT_COLORS.length];
}

/** Fills in every parameter of a mesh, clamped to its supported range. */
export function normalizeMeshParams(mesh, params) {
  const fields = MESH_PARAMS[mesh] || MESH_PARAMS.cube;
  const source = isObject(params) ? params : {};
  const next = {};
  Object.entries(fields).forEach(([key, field]) => {
    let value = num(source[key], field.value);
    if (field.integer) value = Math.round(value);
    if (field.min !== undefined) value = Math.max(field.min, value);
    if (field.max !== undefined) value = Math.min(field.max, value);
    next[key] = value;
  });
  return next;
}

/** Resolves a mesh name, following the alias table and common casing. */
function resolveMesh(raw) {
  const value = String(raw || "").trim().toLowerCase();
  if (MESH_KEYS.includes(value)) return value;
  if (MESH_ALIASES[value]) return MESH_ALIASES[value];
  return null;
}

/**
 * Validates optional spin animations. Parts can be given by node id or name;
 * top-level parts stay with the first animation that claims them so two
 * pivots never fight over one mesh.
 */
function normalizeAnimations(rawAnimations, nodes, warnings) {
  if (!Array.isArray(rawAnimations)) return [];
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const byName = new Map();
  nodes.forEach((node) => {
    const key = node.name.trim().toLowerCase();
    byName.set(key, [...(byName.get(key) || []), node]);
  });

  const claimed = new Set();
  const usedIds = new Set();
  const animations = [];

  rawAnimations.forEach((raw, index) => {
    const label = isObject(raw) && raw.name ? String(raw.name).trim() : `Animation ${index + 1}`;
    if (!isObject(raw)) {
      warnings.push(`${label} is not an object; skipped.`);
      return;
    }

    const wanted = [];
    (Array.isArray(raw.parts) ? raw.parts : []).forEach((ref) => {
      const key = String(ref ?? "").trim().toLowerCase();
      if (!key) return;
      const matches = byId.has(key) ? [byId.get(key)] : byName.get(key) || [];
      matches.forEach((node) => {
        if (!wanted.includes(node)) wanted.push(node);
      });
    });

    const parts = [];
    wanted.forEach((node) => {
      if (node.parent) {
        warnings.push(`“${node.name}” is not a top-level mesh; skipped in ${label}.`);
        return;
      }
      if (claimed.has(node.id)) {
        warnings.push(`“${node.name}” is used by more than one animation; kept in the first.`);
        return;
      }
      parts.push(node.id);
    });
    if (!parts.length) {
      warnings.push(`${label} has no usable parts; skipped.`);
      return;
    }
    parts.forEach((id) => claimed.add(id));

    let id = String(raw.id || raw.name || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, "-")
      .replace(/^-+|-+$/g, "");
    if (!id) id = `motion-${index + 1}`;
    while (usedIds.has(id)) id = `${id}-${index + 1}`;
    usedIds.add(id);

    const base = {
      id,
      name: String(raw.name || "").trim(),
      parts,
      pivot: vec3(raw.pivot, [0, 0, 0]),
    };

    if (raw.type === "swing") {
      animations.push({
        ...base,
        name: base.name || `Swing ${index + 1}`,
        type: "swing",
        axis: SPIN_AXES.includes(raw.axis) ? raw.axis : "x",
        angle: clamp(num(raw.angle, 0.5), 0.01, MAX_SWING_ANGLE),
        period: clamp(num(raw.period, 2.4), 0.2, MAX_SWING_PERIOD),
        phase: clamp(num(raw.phase, 0), -Math.PI * 2, Math.PI * 2),
      });
      return;
    }

    animations.push({
      ...base,
      name: base.name || `Spin ${index + 1}`,
      axis: SPIN_AXES.includes(raw.axis) ? raw.axis : "y",
      speed: clamp(num(raw.speed, 1), -MAX_SPIN_SPEED, MAX_SPIN_SPEED),
    });
  });

  return animations;
}

/**
 * Text from a model → plain object. Accepts a bare JSON object, a fenced
 * ```json block, or JSON surrounded by chatter.
 */
export function parseSceneSpec(text) {
  if (isObject(text)) return text;
  if (typeof text !== "string" || !text.trim()) {
    throw new Error("The model returned an empty response.");
  }
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const body = fenced ? fenced[1] : text;
  const start = body.indexOf("{");
  const end = body.lastIndexOf("}");
  if (start === -1 || end <= start) {
    throw new Error("The model did not return a JSON object.");
  }
  const slice = body.slice(start, end + 1);
  try {
    const parsed = JSON.parse(slice);
    if (!isObject(parsed)) throw new Error("Not an object");
    return parsed;
  } catch {
    throw new Error("The model returned JSON that could not be parsed.");
  }
}

/**
 * Spec → validated plan. Unknown meshes are a hard error (silently swapping a
 * shape would surprise the user); unknown parents, cycles and out-of-range
 * values are repaired and reported as warnings.
 */
export function planFromSpec(spec) {
  const source = parseSceneSpec(spec);
  const rawNodes = Array.isArray(source.nodes) ? source.nodes : [];
  if (!rawNodes.length) {
    throw new Error("The plan has no meshes.");
  }
  if (rawNodes.length > MAX_NODES) {
    throw new Error(
      `The plan has ${rawNodes.length} meshes; the limit is ${MAX_NODES}. Ask for fewer parts.`
    );
  }

  const warnings = [];
  const usedIds = new Set();
  const nodes = rawNodes.map((raw, index) => {
    if (!isObject(raw)) throw new Error(`Mesh ${index + 1} is not an object.`);
    const mesh = resolveMesh(raw.mesh || raw.type || raw.kind);
    if (!mesh) {
      const given = raw.mesh || raw.type || raw.kind || "nothing";
      throw new Error(
        `Unsupported mesh “${given}”. Use one of: ${MESH_KEYS.join(", ")}.`
      );
    }
    let id = String(raw.id || raw.name || "").trim().toLowerCase();
    id = id.replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "");
    if (!id) id = `mesh-${index + 1}`;
    while (usedIds.has(id)) id = `${id}-${index + 1}`;
    usedIds.add(id);
    return {
      id,
      parent: typeof raw.parent === "string" ? raw.parent.trim().toLowerCase() : "",
      name: String(raw.name || "").trim() || `${mesh} ${index + 1}`,
      mesh,
      params: normalizeMeshParams(mesh, raw.params),
      position: vec3(raw.position, [0, 0, 0]),
      rotation: vec3(raw.rotation, [0, 0, 0], {
        min: -Math.PI * 2,
        max: Math.PI * 2,
      }),
      scale: vec3(raw.scale, [1, 1, 1], { min: MIN_SCALE, max: MAX_SCALE }),
      color: normalizeColor(raw.color, index),
      material: MATERIALS[raw.material] ? raw.material : "plastic",
    };
  });

  // Parents must exist; a dangling reference becomes a root mesh instead of
  // dropping geometry the user asked for.
  const byId = new Map(nodes.map((node) => [node.id, node]));
  nodes.forEach((node) => {
    if (!node.parent) return;
    if (node.parent === node.id) {
      warnings.push(`“${node.name}” cannot be its own parent; moved to the top level.`);
      node.parent = "";
      return;
    }
    if (!byId.has(node.parent)) {
      warnings.push(`“${node.name}” refers to a missing parent; moved to the top level.`);
      node.parent = "";
    }
  });

  // Depth and cycles: walk up from every node with a hard step limit.
  nodes.forEach((node) => {
    let depth = 0;
    let current = node;
    const seen = new Set([node.id]);
    while (current?.parent) {
      depth += 1;
      if (seen.has(current.parent)) {
        throw new Error(`Cycle in parent references around “${node.name}”.`);
      }
      seen.add(current.parent);
      current = byId.get(current.parent);
      if (depth > MAX_DEPTH) {
        throw new Error(
          `Nesting is deeper than ${MAX_DEPTH} levels around “${node.name}”.`
        );
      }
    }
  });

  return {
    name: String(source.name || "").trim() || "AI object",
    summary: String(source.summary || "").trim(),
    nodes,
    animations: normalizeAnimations(source.animations, nodes, warnings),
    warnings,
  };
}

/** "Staircase — 6 meshes: cube ×6" */
export function planToSummary(plan) {
  const nodes = plan?.nodes || [];
  const counts = new Map();
  nodes.forEach((node) => counts.set(node.mesh, (counts.get(node.mesh) || 0) + 1));
  const parts = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([mesh, count]) => `${mesh} ×${count}`)
    .join(", ");
  const title = plan?.name || "AI object";
  return `${title} — ${nodes.length} mesh${nodes.length === 1 ? "" : "es"}${
    parts ? ` (${parts})` : ""
  }`;
}

/** Plan → commands for the scene command layer. */
export function planToCommands(plan) {
  if (!plan || !Array.isArray(plan.nodes) || !plan.nodes.length) return [];
  return [{ type: "build", plan }];
}
