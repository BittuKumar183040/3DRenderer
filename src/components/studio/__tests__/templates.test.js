import { describe, expect, it } from "vitest";
import * as THREE from "three";
import {
  HELICOPTER_PLAN,
  STUDIO_TEMPLATES,
  buildHelicopterSpec,
} from "../templates";
import { createPrimitive } from "../primitives";
import { MESH_KEYS, planFromSpec } from "../ai/sceneSpec";
import { addSpinGroups, advanceSpin, collectSpinNodes } from "../spinAnimation";

/** Builds a plan into real meshes and returns them in a world-space group. */
function buildMeshes(plan) {
  const group = new THREE.Group();
  const meshes = new Map();
  plan.nodes.forEach((node) => {
    const mesh = createPrimitive(node.mesh, node.params);
    mesh.name = node.name;
    mesh.position.set(...node.position);
    mesh.rotation.set(...node.rotation);
    mesh.scale.set(...node.scale);
    meshes.set(node.id, mesh);
  });
  plan.nodes.forEach((node) => {
    const mesh = meshes.get(node.id);
    (node.parent ? meshes.get(node.parent) : group).add(mesh);
  });
  group.updateMatrixWorld(true);
  return { group, meshes, list: [...meshes.values()] };
}

const named = (list, pattern) => list.filter((mesh) => pattern.test(mesh.name));

describe("templates: helicopter plan", () => {
  it("validates as a portable scene plan with no warnings", () => {
    const plan = planFromSpec(buildHelicopterSpec());
    expect(plan.name).toBe("Rescue helicopter");
    expect(plan.warnings).toEqual([]);
    expect(plan.nodes.length).toBe(HELICOPTER_PLAN.nodes.length);
    expect(plan.nodes.length).toBeGreaterThan(80);
    expect(plan.nodes.length).toBeLessThanOrEqual(200);
    expect(plan.summary).toMatch(/helicopter/i);
  });

  it("uses only supported meshes and materials", () => {
    const materials = new Set(planFromSpec(buildHelicopterSpec()).nodes.map((n) => n.material));
    HELICOPTER_PLAN.nodes.forEach((node) => {
      expect(MESH_KEYS).toContain(node.mesh);
      expect(node.id).toMatch(/^heli-\d+$/);
      expect(node.parent).toBe("");
    });
    expect([...materials].sort()).toEqual(["chrome", "glass", "matte", "metal", "paint", "rubber"]);
  });

  it("has the parts that identify a helicopter", () => {
    const names = HELICOPTER_PLAN.nodes.map((node) => node.name);
    const has = (pattern) => names.some((name) => pattern.test(name));
    expect(has(/^Canopy glass$/)).toBe(true);
    expect(has(/^Fuselage star R$/)).toBe(true);
    expect(has(/^Fuselage star L$/)).toBe(true);
    expect(has(/^Engine cowling$/)).toBe(true);
    expect(has(/^Engine intake R$/)).toBe(true);
    expect(has(/^Tail boom$/)).toBe(true);
    expect(has(/^Tail fin$/)).toBe(true);
    expect(has(/^Exhaust pipe$/)).toBe(true);
    expect(has(/^Antenna mast$/)).toBe(true);
  });

  it("has four main rotor blades and three tail rotor blades", () => {
    const names = HELICOPTER_PLAN.nodes.map((node) => node.name);
    expect(names.filter((name) => /^Main rotor blade \d$/.test(name))).toHaveLength(4);
    expect(names.filter((name) => /^Main rotor red tip \d$/.test(name))).toHaveLength(4);
    expect(names.filter((name) => /^Tail rotor blade \d$/.test(name))).toHaveLength(3);
    expect(names.filter((name) => /^Tail rotor blade tip \d$/.test(name))).toHaveLength(3);
  });

  it("has two skid rails, four struts and two cross tubes", () => {
    const names = HELICOPTER_PLAN.nodes.map((node) => node.name);
    expect(names.filter((name) => /^Skid rail [RL]$/.test(name))).toHaveLength(2);
    expect(names.filter((name) => /^Skid strut [RL]/.test(name))).toHaveLength(4);
    expect(names.filter((name) => /^Skid cross tube \d$/.test(name))).toHaveLength(2);
    expect(names.filter((name) => /^Skid rubber grip [RL]$/.test(name))).toHaveLength(2);
  });

  it("puts the glazing on glass and keeps it out of the shadow map", () => {
    const glass = HELICOPTER_PLAN.nodes.filter((node) => node.material === "glass");
    expect(glass.length).toBeGreaterThanOrEqual(4);
    expect(glass.every((node) => node.mesh === "sphere")).toBe(true);
    expect(glass.map((node) => node.name)).toContain("Canopy glass");
    expect(glass.map((node) => node.name)).toContain("Door window R");
    expect(glass.map((node) => node.name)).toContain("Door window L");
  });

  it("is published as a studio template", () => {
    expect(STUDIO_TEMPLATES).toHaveLength(1);
    const [template] = STUDIO_TEMPLATES;
    expect(template.key).toBe("helicopter");
    expect(template.name).toBe("Rescue helicopter");
    expect(template.plan).toBe(HELICOPTER_PLAN);
    expect(template.description).toContain(String(HELICOPTER_PLAN.nodes.length));
  });

  it("declares optional main and tail rotor spin animations", () => {
    expect(HELICOPTER_PLAN.animations).toHaveLength(2);
    const [main, tail] = HELICOPTER_PLAN.animations;
    expect(main).toMatchObject({
      id: "main-rotor",
      name: "Main rotor",
      pivot: [0, 4.65, -0.78],
      axis: "y",
      speed: 3,
    });
    expect(tail).toMatchObject({
      id: "tail-rotor",
      name: "Tail rotor",
      pivot: [0.38, 4.05, -5.45],
      axis: "x",
      speed: 7.5,
    });
    expect(main.parts).toHaveLength(16);
    expect(tail.parts).toHaveLength(6);

    const byId = new Map(HELICOPTER_PLAN.nodes.map((node) => [node.id, node.name]));
    expect(main.parts.map((id) => byId.get(id))).toEqual(
      expect.arrayContaining(["Main rotor blade 1", "Main rotor white tip 4", "Main rotor grip 2"])
    );
    expect(tail.parts.map((id) => byId.get(id))).toEqual(
      expect.arrayContaining(["Tail rotor blade 1", "Tail rotor blade tip 3"])
    );
    expect(main.parts.every((id) => byId.has(id))).toBe(true);
    expect(tail.parts.every((id) => byId.has(id))).toBe(true);
  });
});

describe("templates: helicopter geometry", () => {
  const { group, list } = buildMeshes(HELICOPTER_PLAN);
  const box = new THREE.Box3().setFromObject(group);
  const size = box.getSize(new THREE.Vector3());

  it("rests on the ground at y = 0", () => {
    expect(box.min.y).toBeGreaterThanOrEqual(-0.01);
    expect(box.min.y).toBeLessThan(0.15);
  });

  it("has realistic overall proportions", () => {
    // Rotor diameter is the widest part; the body and tail are shorter.
    expect(size.x).toBeGreaterThan(10);
    expect(size.x).toBeLessThan(13);
    expect(size.z).toBeGreaterThan(10);
    expect(size.z).toBeLessThan(13);
    expect(size.y).toBeGreaterThan(5);
    expect(size.y).toBeLessThan(6.5);
  });

  it("keeps every part finite and inside a sane local position range", () => {
    HELICOPTER_PLAN.nodes.forEach((node) => {
      node.position.forEach((value) => {
        expect(Number.isFinite(value)).toBe(true);
        expect(Math.abs(value)).toBeLessThan(20);
      });
      node.rotation.forEach((value) => expect(Number.isFinite(value)).toBe(true));
      node.scale.forEach((value) => expect(value).toBeGreaterThan(0));
    });
    expect(list.every((mesh) => mesh.isMesh)).toBe(true);
  });

  it("places the rotor above the fuselage and the skids below it", () => {
    const mast = named(list, /^Rotor mast$/)[0];
    const hub = named(list, /^Rotor hub$/)[0];
    const blades = named(list, /^Main rotor blade \d$/);
    const rail = named(list, /^Skid rail R$/)[0];
    const body = named(list, /^Fuselage body$/)[0];

    const hubPoint = hub.getWorldPosition(new THREE.Vector3());
    const bodyBox = new THREE.Box3().setFromObject(body);
    expect(hubPoint.y).toBeGreaterThan(4.4);
    expect(bodyBox.max.y).toBeLessThan(hubPoint.y);
    expect(mast.getWorldPosition(new THREE.Vector3()).y).toBeGreaterThan(4);
    blades.forEach((blade) => {
      const bladeBox = new THREE.Box3().setFromObject(blade);
      expect(bladeBox.min.y).toBeGreaterThan(4);
    });
    expect(new THREE.Box3().setFromObject(rail).max.y).toBeLessThan(1);
    expect(new THREE.Box3().setFromObject(rail).min.y).toBeLessThan(0.1);
  });

  it("centres the four-blade rotor on the mast", () => {
    const hub = named(list, /^Rotor hub$/)[0];
    const pivot = hub.getWorldPosition(new THREE.Vector3());
    const blades = named(list, /^Main rotor blade \d$/);
    const tips = blades.map((blade) => {
      const bladeBox = new THREE.Box3().setFromObject(blade);
      return bladeBox.getCenter(new THREE.Vector3());
    });
    const centre = tips
      .reduce((sum, point) => sum.add(point), new THREE.Vector3())
      .multiplyScalar(1 / tips.length);
    expect(centre.x).toBeCloseTo(pivot.x, 1);
    expect(centre.z).toBeCloseTo(pivot.z, 1);
    // Opposite blades are paired, so each tip has a partner across the hub.
    tips.forEach((tip) => {
      const opposite = tips.find(
        (other) =>
          Math.abs(tip.x + other.x - 2 * pivot.x) < 0.05 &&
          Math.abs(tip.z + other.z - 2 * pivot.z) < 0.05
      );
      expect(opposite).toBeTruthy();
    });
  });

  it("puts the tail rotor behind the cabin and beside the fin", () => {
    const tailHub = named(list, /^Tail rotor hub$/)[0];
    const fin = named(list, /^Tail fin$/)[0];
    const canopy = named(list, /^Canopy glass$/)[0];
    const hubBox = new THREE.Box3().setFromObject(tailHub);
    const finBox = new THREE.Box3().setFromObject(fin);
    const canopyBox = new THREE.Box3().setFromObject(canopy);

    expect(hubBox.max.z).toBeLessThan(canopyBox.min.z - 4);
    expect(hubBox.min.x).toBeGreaterThan(finBox.max.x - 0.05);
  });

  it("spans the cockpit with glass in front of the body", () => {
    const canopy = named(list, /^Canopy glass$/)[0];
    const body = named(list, /^Fuselage body$/)[0];
    const canopyBox = new THREE.Box3().setFromObject(canopy);
    const bodyBox = new THREE.Box3().setFromObject(body);
    expect(canopyBox.max.z).toBeGreaterThan(bodyBox.max.z + 0.8);
    expect(canopyBox.min.y).toBeGreaterThan(bodyBox.min.y);
  });

  it("mounts a star emblem on both flanks outside the fuselage", () => {
    const right = named(list, /^Fuselage star R$/)[0];
    const left = named(list, /^Fuselage star L$/)[0];
    const rightBox = new THREE.Box3().setFromObject(right);
    const leftBox = new THREE.Box3().setFromObject(left);
    expect(rightBox.min.x).toBeGreaterThan(0.9);
    expect(leftBox.max.x).toBeLessThan(-0.9);
    expect(rightBox.getSize(new THREE.Vector3()).y).toBeGreaterThan(1.3);
  });

  it("wraps the rotor parts in two pivots without moving them", () => {
    const { group, meshes } = buildMeshes(HELICOPTER_PLAN);
    const before = new THREE.Box3().setFromObject(group);
    const motions = addSpinGroups(group, meshes, HELICOPTER_PLAN.animations);
    const after = new THREE.Box3().setFromObject(group);

    expect(motions.map((motion) => motion.name)).toEqual(["Main rotor", "Tail rotor"]);
    expect(motions.map((motion) => motion.parts)).toEqual([16, 6]);
    expect(after.min.toArray()).toEqual(before.min.toArray().map((value) => expect.closeTo(value, 5)));
    expect(after.max.toArray()).toEqual(before.max.toArray().map((value) => expect.closeTo(value, 5)));

    const pivots = collectSpinNodes([group]);
    expect(pivots.map((pivot) => pivot.name)).toEqual(["Main rotor", "Tail rotor"]);
    expect(group.children.filter((child) => child.userData.studioSpin)).toHaveLength(2);
  });

  it("turns both rotors when the spin is advanced", () => {
    const { group, meshes } = buildMeshes(HELICOPTER_PLAN);
    addSpinGroups(group, meshes, HELICOPTER_PLAN.animations);
    const pivots = collectSpinNodes([group]);
    const [main, tail] = pivots;
    const blade = named([...meshes.values()], /^Main rotor blade 1$/)[0];
    const tip = named([...meshes.values()], /^Tail rotor blade tip 1$/)[0];
    const radius = () => blade.position.length();
    const startRadius = radius();
    const startTip = new THREE.Vector3();
    tip.getWorldPosition(startTip);

    expect(advanceSpin(pivots, 0.05)).toBe(2);
    expect(main.rotation.y).toBeCloseTo(0.15, 6);
    expect(tail.rotation.x).toBeCloseTo(0.375, 6);
    expect(radius()).toBeCloseTo(startRadius, 6);
    const movedTip = new THREE.Vector3();
    tip.getWorldPosition(movedTip);
    expect(movedTip.distanceTo(startTip)).toBeGreaterThan(0.01);
    // Only the rotors move; the fuselage stays still.
    const body = named([...meshes.values()], /^Fuselage body$/)[0];
    expect(body.rotation.toArray().slice(0, 3)).toEqual([0, 0, 0]);
  });
});
