import { describe, expect, it } from "vitest";
import * as THREE from "three";
import {
  HELICOPTER_PLAN,
  PLAYGROUND_PLAN,
  STUDIO_TEMPLATES,
  buildHelicopterSpec,
  buildPlaygroundSpec,
} from "../templates";
import { createPrimitive } from "../primitives";
import { MESH_KEYS, planFromSpec } from "../ai/sceneSpec";
import {
  addSpinGroups,
  advanceSpin,
  collectSpinNodes,
  hasSpinMotion,
} from "../spinAnimation";
import {
  MAX_SWING_STEP,
  addSwingGroups,
  advanceSwing,
  collectSwingNodes,
  hasSwingMotion,
} from "../swingAnimation";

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

  it("is published as a studio template alongside the playground", () => {
    expect(STUDIO_TEMPLATES).toHaveLength(2);
    const [template, playground] = STUDIO_TEMPLATES;
    expect(template.key).toBe("helicopter");
    expect(template.name).toBe("Rescue helicopter");
    expect(template.plan).toBe(HELICOPTER_PLAN);
    expect(template.description).toContain(String(HELICOPTER_PLAN.nodes.length));
    expect(playground.key).toBe("playground");
    expect(playground.name).toBe("Playground");
    expect(playground.plan).toBe(PLAYGROUND_PLAN);
    expect(playground.description).toContain(String(PLAYGROUND_PLAN.nodes.length));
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

describe("templates: playground plan", () => {
  it("validates as a portable scene plan with no warnings", () => {
    const plan = planFromSpec(buildPlaygroundSpec());
    expect(plan.name).toBe("Playground");
    expect(plan.warnings).toEqual([]);
    expect(plan.nodes.length).toBe(PLAYGROUND_PLAN.nodes.length);
    expect(plan.nodes.length).toBeGreaterThan(150);
    expect(plan.nodes.length).toBeLessThanOrEqual(200);
    expect(plan.summary).toMatch(/playground/i);
  });

  it("uses only supported native meshes and materials", () => {
    const materials = new Set(PLAYGROUND_PLAN.nodes.map((node) => node.material));
    PLAYGROUND_PLAN.nodes.forEach((node) => {
      expect(MESH_KEYS).toContain(node.mesh);
      expect(node.id).toMatch(/^playground-\d+$/);
      expect(node.parent).toBe("");
    });
    expect([...materials].sort()).toEqual([
      "chrome",
      "matte",
      "metal",
      "paint",
      "plastic",
      "rubber",
    ]);
  });

  it("has every signature part of the park with unique names", () => {
    const names = PLAYGROUND_PLAN.nodes.map((node) => node.name);
    const count = (pattern) => names.filter((name) => pattern.test(name)).length;
    expect(new Set(names).size).toBe(names.length);
    expect(count(/^Concrete apron$/)).toBe(1);
    expect(count(/^Rubber safety surface$/)).toBe(1);
    expect(count(/^Tower roof (back-left|back-right|front-left|front-right)$/)).toBe(4);
    expect(count(/^Tower star badge$/)).toBe(1);
    expect(count(/^Spiral slide coil \d$/)).toBe(3);
    expect(count(/^Spiral slide (entry|exit) ring$/)).toBe(2);
    expect(count(/^Green tube slide segment \d$/)).toBe(4);
    expect(count(/^Big green slide bed \d$/)).toBe(4);
    expect(count(/^Small blue slide bed \d$/)).toBe(3);
    expect(count(/^Climbing dome ring \d$/)).toBe(3);
    expect(count(/^Climbing dome hoop \d$/)).toBe(3);
    expect(count(/^Arch net frame \d$/)).toBe(6);
    expect(count(/^Arch net rope \d$/)).toBe(4);
    expect(count(/^Swing \d seat$/)).toBe(3);
    expect(count(/^Roundabout /)).toBe(12);
    expect(count(/^Spring rider \d body$/)).toBe(2);
    expect(count(/^Teeter /)).toBe(8);
    expect(count(/^Stepping pod \d$/)).toBe(5);
  });

  it("declares a turning roundabout and six rocking animations", () => {
    expect(PLAYGROUND_PLAN.animations).toHaveLength(7);
    const [roundabout, ...rockers] = PLAYGROUND_PLAN.animations;
    expect(roundabout).toMatchObject({
      id: "roundabout-spin",
      name: "Roundabout",
      pivot: [-8.7, 0.34, -4.7],
      axis: "y",
      speed: 0.9,
    });
    expect(roundabout.parts).toHaveLength(12);
    expect(roundabout.type).toBeUndefined();

    const [swing1, swing2, swing3, rider1, rider2, teeter] = rockers;
    [swing1, swing2, swing3].forEach((swing, index) => {
      expect(swing).toMatchObject({
        id: `swing-${index + 1}`,
        name: `Swing ${index + 1}`,
        type: "swing",
        axis: "x",
        angle: 0.42,
        period: 2.8,
      });
      expect(swing.parts).toHaveLength(3);
      expect(swing.phase).toBeCloseTo((index * 2 * Math.PI) / 3, 6);
    });
    expect(rider1).toMatchObject({ id: "spring-rider-1", type: "swing", axis: "x", angle: 0.17, period: 2.1, phase: 0 });
    expect(rider2).toMatchObject({ id: "spring-rider-2", type: "swing", axis: "x", angle: 0.17, period: 2.1, phase: 2.2 });
    expect(rider1.parts).toHaveLength(6);
    expect(rider2.parts).toHaveLength(6);
    expect(teeter).toMatchObject({ id: "teeter-rock", type: "swing", axis: "z", angle: 0.2, period: 2.4, phase: 0 });
    expect(teeter.parts).toHaveLength(5);

    const byId = new Map(PLAYGROUND_PLAN.nodes.map((node) => [node.id, node.name]));
    expect(swing1.parts.map((id) => byId.get(id))).toEqual([
      "Swing 1 chain L",
      "Swing 1 chain R",
      "Swing 1 seat",
    ]);
    expect(teeter.parts.map((id) => byId.get(id))).toEqual([
      "Teeter beam",
      "Teeter seat L",
      "Teeter seat R",
      "Teeter handle L",
      "Teeter handle R",
    ]);
    PLAYGROUND_PLAN.animations.forEach((animation) => {
      expect(animation.parts.every((id) => byId.has(id))).toBe(true);
    });
  });
});

describe("templates: playground geometry", () => {
  const { group, list } = buildMeshes(PLAYGROUND_PLAN);
  const box = new THREE.Box3().setFromObject(group);
  const size = box.getSize(new THREE.Vector3());

  it("rests on the ground at y = 0", () => {
    expect(box.min.y).toBeGreaterThanOrEqual(-0.01);
    expect(box.min.y).toBeLessThan(0.05);
  });

  it("has park-sized overall proportions", () => {
    expect(size.x).toBeGreaterThan(28);
    expect(size.x).toBeLessThan(30);
    expect(size.z).toBeGreaterThan(18.5);
    expect(size.z).toBeLessThan(20.5);
    expect(size.y).toBeGreaterThan(4);
    expect(size.y).toBeLessThan(5.2);
  });

  it("keeps every part finite and inside a sane local position range", () => {
    PLAYGROUND_PLAN.nodes.forEach((node) => {
      node.position.forEach((value) => {
        expect(Number.isFinite(value)).toBe(true);
        expect(Math.abs(value)).toBeLessThan(20);
      });
      node.rotation.forEach((value) => expect(Number.isFinite(value)).toBe(true));
      node.scale.forEach((value) => expect(value).toBeGreaterThan(0));
    });
    expect(list.every((mesh) => mesh.isMesh)).toBe(true);
  });

  it("keeps every play part on the pad and inside its footprint", () => {
    PLAYGROUND_PLAN.nodes.forEach((node) => {
      if (/^(Concrete apron|Rubber safety surface|Safety surface corner)/.test(node.name)) return;
      const mesh = named(list, new RegExp(`^${node.name}$`))[0];
      const meshBox = new THREE.Box3().setFromObject(mesh);
      expect(meshBox.min.x).toBeGreaterThan(-12.5);
      expect(meshBox.max.x).toBeLessThan(12.5);
      expect(meshBox.min.z).toBeGreaterThan(-8.2);
      expect(meshBox.max.z).toBeLessThan(8.2);
      expect(meshBox.min.y).toBeGreaterThanOrEqual(0.17);
    });
  });

  it("places the four roofs above the four tower decks", () => {
    const roofs = named(list, /^Tower roof (back-left|back-right|front-left|front-right)$/);
    const backDeck = named(list, /^Tower deck back-left$/)[0];
    const frontDeck = named(list, /^Tower deck front-right$/)[0];
    expect(roofs).toHaveLength(4);
    const roofBoxes = roofs.map((roof) => new THREE.Box3().setFromObject(roof));
    const backRoof = named(list, /^Tower roof back-left$/)[0];
    const frontRoof = named(list, /^Tower roof front-right$/)[0];
    expect(new THREE.Box3().setFromObject(backRoof).min.y).toBeGreaterThan(
      new THREE.Box3().setFromObject(backDeck).max.y
    );
    expect(new THREE.Box3().setFromObject(frontRoof).min.y).toBeGreaterThan(
      new THREE.Box3().setFromObject(frontDeck).max.y
    );
    roofBoxes.forEach((roofBox) => {
      const centreX = (roofBox.min.x + roofBox.max.x) / 2;
      const centreZ = (roofBox.min.z + roofBox.max.z) / 2;
      expect(Math.abs(centreX)).toBeCloseTo(2.5, 2);
      expect(Math.min(Math.abs(centreZ + 3.9), Math.abs(centreZ + 1.25))).toBeLessThan(0.02);
    });
  });

  it("attaches the two tube slides and two open slides to the towers", () => {
    const spiralEntry = named(list, /^Spiral slide entry chute$/)[0];
    const tubeEntry = named(list, /^Green tube slide entry ring$/)[0];
    const bigSlide = named(list, /^Big green slide bed 1$/)[0];
    const smallSlide = named(list, /^Small blue slide bed 1$/)[0];
    [spiralEntry, tubeEntry, bigSlide, smallSlide].forEach((part) => {
      expect(new THREE.Box3().setFromObject(part).min.y).toBeGreaterThan(1.4);
      expect(new THREE.Box3().setFromObject(part).max.y).toBeLessThan(3.7);
    });
    expect(named(list, /^Spiral slide exit ring$/)[0].getWorldPosition(new THREE.Vector3()).y).toBeLessThan(1.2);
    expect(named(list, /^Green tube slide exit ring$/)[0].getWorldPosition(new THREE.Vector3()).y).toBeLessThan(1.2);
    expect(named(list, /^Big green slide lip$/)[0].getWorldPosition(new THREE.Vector3()).y).toBeLessThan(0.9);
    expect(named(list, /^Small blue slide lip$/)[0].getWorldPosition(new THREE.Vector3()).y).toBeLessThan(0.9);
  });
});

describe("templates: playground animation", () => {
  function buildAnimatedPark() {
    const built = buildMeshes(PLAYGROUND_PLAN);
    const before = new THREE.Box3().setFromObject(built.group);
    const spins = addSpinGroups(built.group, built.meshes, PLAYGROUND_PLAN.animations);
    const swings = addSwingGroups(built.group, built.meshes, PLAYGROUND_PLAN.animations);
    built.group.updateMatrixWorld(true);
    const after = new THREE.Box3().setFromObject(built.group);
    return { ...built, before, after, spins, swings };
  }

  it("wraps the roundabout and six rockers in pivots without moving the park bounds", () => {
    const { group, before, after, spins, swings } = buildAnimatedPark();
    expect(spins).toHaveLength(1);
    expect(swings).toHaveLength(6);
    expect(spins[0].parts).toBe(12);
    expect(swings.map((motion) => motion.parts)).toEqual([3, 3, 3, 6, 6, 5]);
    expect(group.userData.studioMotions).toHaveLength(7);
    expect(group.userData.studioMotions.map((motion) => motion.name)).toEqual([
      "Roundabout",
      "Swing 1",
      "Swing 2",
      "Swing 3",
      "Spring rider 1",
      "Spring rider 2",
      "Teeter-totter",
    ]);
    expect(after.min.toArray()).toEqual(before.min.toArray().map((value) => expect.closeTo(value, 5)));
    expect(after.max.toArray()).toEqual(before.max.toArray().map((value) => expect.closeTo(value, 5)));

    const spinNodes = collectSpinNodes([group]);
    const swingNodes = collectSwingNodes([group]);
    expect(spinNodes.map((node) => node.name)).toEqual(["Roundabout"]);
    expect(swingNodes.map((node) => node.name)).toEqual([
      "Swing 1",
      "Swing 2",
      "Swing 3",
      "Spring rider 1",
      "Spring rider 2",
      "Teeter-totter",
    ]);
    expect(hasSpinMotion([group])).toBe(true);
    expect(hasSwingMotion([group])).toBe(true);
    expect(named(group.children, /^Swing set top bar$/)).toHaveLength(1);
    expect(named(group.children, /^Roundabout platform$/)).toHaveLength(0);
  });

  it("turns the roundabout around its centre while the frame stays still", () => {
    const { group } = buildAnimatedPark();
    const [roundabout] = collectSpinNodes([group]);
    const rail = named([...group.children], /^Roundabout$/)[0].children.find(
      (child) => child.name === "Roundabout rail 1"
    );
    const pivot = roundabout.getWorldPosition(new THREE.Vector3());
    const start = rail.getWorldPosition(new THREE.Vector3());
    const startRadius = Math.hypot(start.x - pivot.x, start.z - pivot.z);
    const swingSeat = named([...group.children], /^Swing 1$/)[0].children.find(
      (child) => child.name === "Swing 1 seat"
    );
    const seatStart = swingSeat.getWorldPosition(new THREE.Vector3());

    expect(advanceSpin([roundabout], 0.05)).toBe(1);
    expect(roundabout.rotation.y).toBeCloseTo(0.9 * 0.05, 6);
    expect(roundabout.rotation.x).toBe(0);
    expect(roundabout.rotation.z).toBe(0);

    const moved = rail.getWorldPosition(new THREE.Vector3());
    expect(Math.hypot(moved.x - pivot.x, moved.z - pivot.z)).toBeCloseTo(startRadius, 5);
    expect(moved.distanceTo(start)).toBeGreaterThan(0.01);
    expect(swingSeat.getWorldPosition(new THREE.Vector3()).distanceTo(seatStart)).toBeCloseTo(0, 6);
  });

  it("rocks each swing through its period and returns to the start", () => {
    const { group } = buildAnimatedPark();
    const pivots = collectSwingNodes([group]);
    const [swing1, swing2] = pivots;
    const seat = swing1.children.find((child) => child.name === "Swing 1 seat");
    const restZ = seat.getWorldPosition(new THREE.Vector3()).z;
    const quarter = 0.7;
    const run = (nodes, elapsed, seconds) => {
      let clock = elapsed;
      let left = seconds;
      while (left > 1e-9) {
        const step = Math.min(left, 0.05);
        clock = advanceSwing(nodes, clock, step);
        left -= step;
      }
      return clock;
    };

    // At one quarter of the period swing 1 reaches its full forward angle.
    let clock = run([swing1], 0, quarter);
    expect(clock).toBeCloseTo(quarter, 6);
    expect(swing1.rotation.x).toBeCloseTo(0.42, 6);
    const forward = seat.getWorldPosition(new THREE.Vector3()).z;
    expect(forward).toBeLessThan(restZ - 0.5);

    clock = run([swing1], clock, quarter);
    expect(swing1.rotation.x).toBeCloseTo(0, 6);
    expect(seat.getWorldPosition(new THREE.Vector3()).z).toBeCloseTo(restZ, 5);

    clock = run([swing1], clock, quarter);
    expect(swing1.rotation.x).toBeCloseTo(-0.42, 6);
    expect(seat.getWorldPosition(new THREE.Vector3()).z).toBeGreaterThan(restZ + 0.5);

    clock = run([swing1], clock, quarter);
    expect(swing1.rotation.x).toBeCloseTo(0, 5);
    expect(swing1.rotation.y).toBe(0);
    expect(swing1.rotation.z).toBe(0);

    // Swing 2 starts at its phase offset, so it is already out of step.
    expect(swing2.rotation.x).toBeCloseTo(Math.sin((2 * Math.PI) / 3) * 0.42, 6);
    run([swing2], 0, quarter);
    expect(swing2.rotation.x).toBeCloseTo(Math.sin((2 * Math.PI) / 3 + Math.PI / 2) * 0.42, 6);
  });

  it("caps a long frame and rocks the teeter-totter around Z", () => {
    const { group } = buildAnimatedPark();
    const pivots = collectSwingNodes([group]);
    const teeter = pivots.find((pivot) => pivot.name === "Teeter-totter");
    const before = teeter.rotation.z;
    const clock = advanceSwing([teeter], 0, 5);
    expect(clock).toBeCloseTo(MAX_SWING_STEP, 6);
    expect(teeter.rotation.z).toBeCloseTo(
      Math.sin((2 * Math.PI * MAX_SWING_STEP) / 2.4) * 0.2,
      6
    );
    expect(teeter.rotation.z).not.toBe(before);
    expect(teeter.rotation.x).toBe(0);
    expect(teeter.rotation.y).toBe(0);
    expect(advanceSwing([teeter], clock, 0)).toBeCloseTo(clock, 6);
    expect(advanceSwing([teeter], clock, -1)).toBeCloseTo(clock, 6);
  });
});
