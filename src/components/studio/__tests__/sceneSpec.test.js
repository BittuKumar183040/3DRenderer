import { describe, expect, it } from "vitest";
import {
  MESH_KEYS,
  MESH_ALIASES,
  MESH_PARAMS,
  MATERIALS,
  DEFAULT_COLORS,
  SPIN_AXES,
  MAX_NODES,
  MAX_DEPTH,
  SCENE_SPEC_SCHEMA,
  SCENE_SYSTEM_PROMPT,
  normalizeColor,
  normalizeMeshParams,
  parseSceneSpec,
  planFromSpec,
  planToSummary,
  planToCommands,
} from "../ai/sceneSpec";

const spec = (nodes, extra = {}) => ({ name: "Test object", summary: "A test", nodes, ...extra });

describe("sceneSpec: constants", () => {
  it("lists the nine mesh keys", () => {
    expect(MESH_KEYS).toEqual([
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
  });

  it("maps every alias to a real mesh key", () => {
    Object.values(MESH_ALIASES).forEach((mesh) => expect(MESH_KEYS).toContain(mesh));
    expect(MESH_ALIASES.box).toBe("cube");
    expect(MESH_ALIASES.ball).toBe("sphere");
    expect(MESH_ALIASES.floor).toBe("plane");
  });

  it("defines parameters for every mesh", () => {
    MESH_KEYS.forEach((mesh) => {
      expect(MESH_PARAMS[mesh]).toBeTruthy();
      Object.values(MESH_PARAMS[mesh]).forEach((field) => {
        expect(Number.isFinite(field.value)).toBe(true);
        expect(field.min).toBeLessThanOrEqual(field.value);
        expect(field.max).toBeGreaterThanOrEqual(field.value);
      });
    });
  });

  it("defines the seven materials and six default colours", () => {
    expect(Object.keys(MATERIALS)).toEqual([
      "plastic",
      "matte",
      "metal",
      "paint",
      "chrome",
      "rubber",
      "glass",
    ]);
    expect(MATERIALS.glass.transparent).toBe(true);
    expect(MATERIALS.glass.opacity).toBeGreaterThan(0);
    expect(MATERIALS.glass.opacity).toBeLessThan(1);
    expect(DEFAULT_COLORS).toHaveLength(6);
    DEFAULT_COLORS.forEach((color) => expect(color).toMatch(/^#[0-9a-f]{6}$/));
  });

  it("exposes the schema and system prompt", () => {
    expect(SCENE_SPEC_SCHEMA.type).toBe("object");
    expect(SCENE_SPEC_SCHEMA.required).toEqual(["name", "nodes"]);
    expect(SCENE_SPEC_SCHEMA.properties.nodes.items.properties.mesh.enum).toEqual(MESH_KEYS);
    expect(SCENE_SYSTEM_PROMPT).toContain("cube");
    expect(SCENE_SYSTEM_PROMPT).toContain("star radius/depth/points");
    expect(SCENE_SYSTEM_PROMPT).toContain("glass");
    expect(SCENE_SYSTEM_PROMPT).toContain(String(MAX_NODES));
    expect(MAX_NODES).toBe(200);
    expect(MAX_DEPTH).toBe(6);
  });
});

describe("sceneSpec: normalizeColor", () => {
  it("keeps a six-digit hex colour in lower case", () => {
    expect(normalizeColor("#A1B2C3")).toBe("#a1b2c3");
    expect(normalizeColor("  #a1b2c3  ")).toBe("#a1b2c3");
  });

  it("expands a three-digit hex colour", () => {
    expect(normalizeColor("#abc")).toBe("#aabbcc");
    expect(normalizeColor("#F0A")).toBe("#ff00aa");
  });

  it("falls back to the default palette by index", () => {
    expect(normalizeColor("red", 0)).toBe(DEFAULT_COLORS[0]);
    expect(normalizeColor("", 1)).toBe(DEFAULT_COLORS[1]);
    expect(normalizeColor(null, 7)).toBe(DEFAULT_COLORS[1]);
    expect(normalizeColor("#12345", 2)).toBe(DEFAULT_COLORS[2]);
  });
});

describe("sceneSpec: normalizeMeshParams", () => {
  it("fills in the defaults for every mesh", () => {
    MESH_KEYS.forEach((mesh) => {
      const params = normalizeMeshParams(mesh, {});
      Object.entries(MESH_PARAMS[mesh]).forEach(([key, field]) => {
        expect(params[key]).toBe(field.value);
      });
    });
  });

  it("keeps valid values", () => {
    expect(normalizeMeshParams("cube", { width: 20, height: 5, depth: 3 })).toEqual({
      width: 20,
      height: 5,
      depth: 3,
    });
  });

  it("clamps values to the supported range", () => {
    expect(normalizeMeshParams("cube", { width: 0, height: 9999, depth: -4 })).toEqual({
      width: 0.05,
      height: 500,
      depth: 0.05,
    });
    expect(normalizeMeshParams("sphere", { radius: 9999, widthSegments: 1, heightSegments: 999 })).toEqual({
      radius: 250,
      widthSegments: 3,
      heightSegments: 64,
    });
  });

  it("rounds integer fields", () => {
    expect(normalizeMeshParams("sphere", { widthSegments: 12.6 }).widthSegments).toBe(13);
    expect(normalizeMeshParams("knot", { p: 2.4, q: 3.5 })).toMatchObject({ p: 2, q: 4 });
  });

  it("ignores fields that do not belong to the mesh", () => {
    expect(normalizeMeshParams("cube", { radius: 5, width: 2 })).toEqual({
      width: 2,
      height: 1.4,
      depth: 1.4,
    });
  });

  it("falls back to defaults for invalid input", () => {
    expect(normalizeMeshParams("cube", null)).toEqual(normalizeMeshParams("cube", {}));
    expect(normalizeMeshParams("cube", { width: "abc" }).width).toBe(1.4);
    expect(normalizeMeshParams("unknown", { width: 2 })).toEqual({
      width: 2,
      height: 1.4,
      depth: 1.4,
    });
  });
});

describe("sceneSpec: parseSceneSpec", () => {
  it("passes through a plain object", () => {
    const input = { name: "A", nodes: [] };
    expect(parseSceneSpec(input)).toBe(input);
  });

  it("parses a bare JSON string", () => {
    expect(parseSceneSpec('{"name":"A","nodes":[]}')).toEqual({ name: "A", nodes: [] });
  });

  it("parses a fenced json block", () => {
    const text = 'Here you go:\n```json\n{"name":"A","nodes":[]}\n```\nDone.';
    expect(parseSceneSpec(text)).toEqual({ name: "A", nodes: [] });
  });

  it("parses JSON surrounded by chatter", () => {
    expect(parseSceneSpec('Sure! {"name":"A","nodes":[]} hope that helps')).toEqual({
      name: "A",
      nodes: [],
    });
  });

  it("rejects an empty response", () => {
    expect(() => parseSceneSpec("")).toThrow("empty response");
    expect(() => parseSceneSpec("   ")).toThrow("empty response");
    expect(() => parseSceneSpec(null)).toThrow("empty response");
  });

  it("rejects text without a JSON object", () => {
    expect(() => parseSceneSpec("no json here")).toThrow("did not return a JSON object");
    expect(() => parseSceneSpec("[1,2,3]")).toThrow("did not return a JSON object");
  });

  it("rejects broken JSON", () => {
    expect(() => parseSceneSpec('{"name": "A", "nodes": [}')).toThrow("could not be parsed");
  });
});

describe("sceneSpec: planFromSpec", () => {
  it("builds a validated plan from a valid spec", () => {
    const plan = planFromSpec(
      spec([
        {
          id: "Step-1",
          name: "Step 1",
          mesh: "cube",
          params: { width: 1.2, height: 0.18, depth: 0.35 },
          position: [0, 0, 0],
          color: "#c9a227",
          material: "metal",
        },
      ])
    );
    expect(plan.name).toBe("Test object");
    expect(plan.summary).toBe("A test");
    expect(plan.warnings).toEqual([]);
    expect(plan.nodes).toHaveLength(1);
    expect(plan.nodes[0]).toEqual({
      id: "step-1",
      parent: "",
      name: "Step 1",
      mesh: "cube",
      params: { width: 1.2, height: 0.18, depth: 0.35 },
      position: [0, 0, 0],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      color: "#c9a227",
      material: "metal",
    });
  });

  it("accepts JSON text as input", () => {
    const plan = planFromSpec(JSON.stringify(spec([{ id: "a", mesh: "sphere" }])));
    expect(plan.nodes[0].mesh).toBe("sphere");
  });

  it("resolves mesh aliases and common casing", () => {
    const plan = planFromSpec(
      spec([
        { id: "a", mesh: "Box" },
        { id: "b", mesh: "ball" },
        { id: "c", mesh: "floor" },
        { id: "d", type: "cylinder" },
        { id: "e", kind: "cone" },
      ])
    );
    expect(plan.nodes.map((node) => node.mesh)).toEqual([
      "cube",
      "sphere",
      "plane",
      "cylinder",
      "cone",
    ]);
  });

  it("fills in defaults for missing fields", () => {
    const plan = planFromSpec(spec([{ mesh: "cube" }]));
    const node = plan.nodes[0];
    expect(node.id).toBe("mesh-1");
    expect(node.name).toBe("cube 1");
    expect(node.color).toBe(DEFAULT_COLORS[0]);
    expect(node.material).toBe("plastic");
    expect(node.position).toEqual([0, 0, 0]);
    expect(node.rotation).toEqual([0, 0, 0]);
    expect(node.scale).toEqual([1, 1, 1]);
    expect(node.params).toEqual(normalizeMeshParams("cube", {}));
  });

  it("uses the default plan name and summary", () => {
    const plan = planFromSpec({ nodes: [{ id: "a", mesh: "cube" }] });
    expect(plan.name).toBe("AI object");
    expect(plan.summary).toBe("");
  });

  it("makes duplicate ids unique", () => {
    const plan = planFromSpec(
      spec([
        { id: "step", mesh: "cube" },
        { id: "step", mesh: "cube" },
        { id: "step", mesh: "cube" },
      ])
    );
    expect(plan.nodes.map((node) => node.id)).toEqual(["step", "step-2", "step-3"]);
  });

  it("slugifies ids and falls back when an id is empty", () => {
    const plan = planFromSpec(
      spec([
        { id: "My Step!", mesh: "cube" },
        { id: "!!!", mesh: "cube" },
      ])
    );
    expect(plan.nodes.map((node) => node.id)).toEqual(["my-step", "mesh-2"]);
  });

  it("clamps position, rotation, scale and params", () => {
    const plan = planFromSpec(
      spec([
        {
          id: "a",
          mesh: "cube",
          position: [9999, -9999, "bad"],
          rotation: [100, -100, 0],
          scale: [0, 100, 2],
          params: { width: 9999, height: 0, depth: 2 },
        },
      ])
    );
    const node = plan.nodes[0];
    expect(node.position).toEqual([500, -500, 0]);
    expect(node.rotation[0]).toBeCloseTo(Math.PI * 2, 6);
    expect(node.rotation[1]).toBeCloseTo(-Math.PI * 2, 6);
    expect(node.scale).toEqual([0.01, 50, 2]);
    expect(node.params).toEqual({ width: 500, height: 0.05, depth: 2 });
  });

  it("falls back to plastic for an unknown material", () => {
    const plan = planFromSpec(spec([{ id: "a", mesh: "cube", material: "wood" }]));
    expect(plan.nodes[0].material).toBe("plastic");
  });

  it("accepts glass, paint, chrome and rubber materials", () => {
    const plan = planFromSpec(
      spec([
        { id: "window", mesh: "cube", material: "glass" },
        { id: "shell", mesh: "sphere", material: "paint" },
        { id: "hub", mesh: "cylinder", material: "chrome" },
        { id: "tyre", mesh: "torus", material: "rubber" },
      ])
    );
    expect(plan.nodes.map((node) => node.material)).toEqual([
      "glass",
      "paint",
      "chrome",
      "rubber",
    ]);
  });

  it("parses star params and clamps its point count", () => {
    const plan = planFromSpec(
      spec([
        { id: "logo", mesh: "star", params: { radius: 0.8, depth: 0.1, points: 99 } },
      ])
    );
    expect(plan.nodes[0].mesh).toBe("star");
    expect(plan.nodes[0].params).toEqual({ radius: 0.8, depth: 0.1, points: 12 });
  });

  it("rejects an empty node list", () => {
    expect(() => planFromSpec({ name: "Empty", nodes: [] })).toThrow("no meshes");
    expect(() => planFromSpec({ name: "Empty" })).toThrow("no meshes");
  });

  it("rejects a plan over the node limit", () => {
    const nodes = Array.from({ length: MAX_NODES + 1 }, (_, index) => ({
      id: `n${index}`,
      mesh: "cube",
    }));
    expect(() => planFromSpec(spec(nodes))).toThrow(`limit is ${MAX_NODES}`);
  });

  it("accepts a plan at the node limit", () => {
    const nodes = Array.from({ length: MAX_NODES }, (_, index) => ({
      id: `n${index}`,
      mesh: "cube",
    }));
    expect(planFromSpec(spec(nodes)).nodes).toHaveLength(MAX_NODES);
  });

  it("rejects a node that is not an object", () => {
    expect(() => planFromSpec(spec(["cube"]))).toThrow("Mesh 1 is not an object");
  });

  it("rejects an unsupported mesh", () => {
    expect(() => planFromSpec(spec([{ id: "a", mesh: "dragon" }]))).toThrow(
      "Unsupported mesh “dragon”"
    );
    expect(() => planFromSpec(spec([{ id: "a" }]))).toThrow("Unsupported mesh “nothing”");
  });

  it("moves a node with a missing parent to the top level with a warning", () => {
    const plan = planFromSpec(spec([{ id: "a", mesh: "cube", parent: "ghost" }]));
    expect(plan.nodes[0].parent).toBe("");
    expect(plan.warnings).toHaveLength(1);
    expect(plan.warnings[0]).toContain("missing parent");
  });

  it("moves a node that is its own parent to the top level with a warning", () => {
    const plan = planFromSpec(spec([{ id: "a", mesh: "cube", parent: "a" }]));
    expect(plan.nodes[0].parent).toBe("");
    expect(plan.warnings[0]).toContain("cannot be its own parent");
  });

  it("keeps a valid parent link", () => {
    const plan = planFromSpec(
      spec([
        { id: "base", mesh: "cube" },
        { id: "top", mesh: "sphere", parent: "base", position: [0, 1.4, 0] },
      ])
    );
    expect(plan.nodes[1].parent).toBe("base");
    expect(plan.warnings).toEqual([]);
  });

  it("rejects a parent cycle", () => {
    expect(() =>
      planFromSpec(
        spec([
          { id: "a", mesh: "cube", parent: "b" },
          { id: "b", mesh: "cube", parent: "a" },
        ])
      )
    ).toThrow("Cycle in parent references");
  });

  it("rejects nesting deeper than the limit", () => {
    const nodes = Array.from({ length: MAX_DEPTH + 2 }, (_, index) => ({
      id: `n${index}`,
      mesh: "cube",
      parent: index === 0 ? "" : `n${index - 1}`,
    }));
    expect(() => planFromSpec(spec(nodes))).toThrow(`deeper than ${MAX_DEPTH}`);
  });

  it("accepts nesting at the limit", () => {
    const nodes = Array.from({ length: MAX_DEPTH + 1 }, (_, index) => ({
      id: `n${index}`,
      mesh: "cube",
      parent: index === 0 ? "" : `n${index - 1}`,
    }));
    expect(planFromSpec(spec(nodes)).nodes).toHaveLength(MAX_DEPTH + 1);
  });
});

describe("sceneSpec: plan animations", () => {
  it("returns an empty animation list when the spec has none", () => {
    expect(planFromSpec(spec([{ id: "a", mesh: "cube" }])).animations).toEqual([]);
    expect(SPIN_AXES).toEqual(["x", "y", "z"]);
  });

  it("resolves part names to node ids and clamps the speed", () => {
    const plan = planFromSpec(
      spec(
        [
          { id: "blade-a", name: "Blade A", mesh: "cube" },
          { id: "blade-b", name: "Blade B", mesh: "cube" },
        ],
        {
          animations: [
            {
              id: "Rotor Spin!",
              name: "Rotor",
              parts: ["Blade A", "blade-b"],
              pivot: [1, 2, 3],
              axis: "x",
              speed: 999,
            },
          ],
        }
      )
    );
    expect(plan.animations).toEqual([
      {
        id: "rotor-spin",
        name: "Rotor",
        parts: ["blade-a", "blade-b"],
        pivot: [1, 2, 3],
        axis: "x",
        speed: 30,
      },
    ]);
    expect(plan.warnings).toEqual([]);
  });

  it("fills in safe animation defaults", () => {
    const plan = planFromSpec(
      spec([{ id: "blade", name: "Blade", mesh: "cube" }], {
        animations: [{ parts: ["blade"], axis: "sideways", speed: "fast" }],
      })
    );
    expect(plan.animations[0]).toEqual({
      id: "motion-1",
      name: "Spin 1",
      parts: ["blade"],
      pivot: [0, 0, 0],
      axis: "y",
      speed: 1,
    });
  });

  it("gives duplicate animation ids a unique suffix", () => {
    const plan = planFromSpec(
      spec(
        [
          { id: "a", mesh: "cube" },
          { id: "b", mesh: "cube" },
        ],
        {
          animations: [
            { id: "spin", name: "One", parts: ["a"] },
            { id: "spin", name: "Two", parts: ["b"] },
          ],
        }
      )
    );
    expect(plan.animations.map((animation) => animation.id)).toEqual(["spin", "spin-2"]);
  });

  it("keeps a part in the first animation that claims it", () => {
    const plan = planFromSpec(
      spec(
        [
          { id: "a", mesh: "cube" },
          { id: "b", mesh: "cube" },
        ],
        {
          animations: [
            { name: "First", parts: ["a", "b"] },
            { name: "Second", parts: ["b"] },
          ],
        }
      )
    );
    expect(plan.animations).toHaveLength(1);
    expect(plan.animations[0].parts).toEqual(["a", "b"]);
    expect(plan.warnings.join(" ")).toContain("no usable parts");
  });

  it("skips nested parts and animations that are not objects", () => {
    const plan = planFromSpec(
      spec(
        [
          { id: "base", mesh: "cube" },
          { id: "top", mesh: "cube", parent: "base" },
        ],
        { animations: ["spin", { name: "Nested", parts: ["top"] }] }
      )
    );
    expect(plan.animations).toEqual([]);
    expect(plan.warnings.length).toBeGreaterThanOrEqual(2);
    expect(plan.warnings.join(" ")).toContain("is not an object");
    expect(plan.warnings.join(" ")).toContain("not a top-level mesh");
  });

  it("normalizes a swing animation with axis, angle, period and phase", () => {
    const plan = planFromSpec(
      spec(
        [
          { id: "seat", name: "Seat", mesh: "cube" },
          { id: "chain", name: "Chain", mesh: "cylinder" },
        ],
        {
          animations: [
            {
              id: "Swing!",
              name: "Seat swing",
              type: "swing",
              parts: ["Seat", "chain"],
              pivot: [1, 2, 3],
              axis: "z",
              angle: 9,
              period: 999,
              phase: 99,
            },
          ],
        }
      )
    );
    expect(plan.animations).toEqual([
      {
        id: "swing",
        name: "Seat swing",
        parts: ["seat", "chain"],
        pivot: [1, 2, 3],
        type: "swing",
        axis: "z",
        angle: Math.PI / 2,
        period: 30,
        phase: Math.PI * 2,
      },
    ]);
    expect(plan.warnings).toEqual([]);
  });

  it("fills in safe swing defaults without changing spin entries", () => {
    const plan = planFromSpec(
      spec(
        [
          { id: "a", mesh: "cube" },
          { id: "b", mesh: "cube" },
        ],
        {
          animations: [
            { type: "swing", parts: ["a"], axis: "sideways", angle: "bad", period: -4 },
            { parts: ["b"], axis: "y", speed: 2 },
          ],
        }
      )
    );
    expect(plan.animations).toEqual([
      {
        id: "motion-1",
        name: "Swing 1",
        parts: ["a"],
        pivot: [0, 0, 0],
        type: "swing",
        axis: "x",
        angle: 0.5,
        period: 0.2,
        phase: 0,
      },
      {
        id: "motion-2",
        name: "Spin 2",
        parts: ["b"],
        pivot: [0, 0, 0],
        axis: "y",
        speed: 2,
      },
    ]);
  });
});

describe("sceneSpec: planToSummary", () => {
  it("summarises the plan with the top mesh counts", () => {
    const plan = {
      name: "Staircase",
      nodes: [
        { mesh: "cube" },
        { mesh: "cube" },
        { mesh: "cube" },
        { mesh: "sphere" },
        { mesh: "sphere" },
        { mesh: "cone" },
      ],
    };
    expect(planToSummary(plan)).toBe("Staircase — 6 meshes (cube ×3, sphere ×2, cone ×1)");
  });

  it("uses the singular for one mesh", () => {
    expect(planToSummary({ name: "Ball", nodes: [{ mesh: "sphere" }] })).toBe(
      "Ball — 1 mesh (sphere ×1)"
    );
  });

  it("falls back to a default name and handles an empty plan", () => {
    expect(planToSummary({ nodes: [] })).toBe("AI object — 0 meshes");
    expect(planToSummary(null)).toBe("AI object — 0 meshes");
  });
});

describe("sceneSpec: planToCommands", () => {
  it("wraps a plan in one build command", () => {
    const plan = { name: "Tower", nodes: [{ id: "a", mesh: "cube" }] };
    expect(planToCommands(plan)).toEqual([{ type: "build", plan }]);
  });

  it("returns an empty list for an empty or missing plan", () => {
    expect(planToCommands(null)).toEqual([]);
    expect(planToCommands({ nodes: [] })).toEqual([]);
    expect(planToCommands({})).toEqual([]);
  });
});
