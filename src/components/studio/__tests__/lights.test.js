import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { LIGHTS, LIGHT_RANGES, createLight, lightOf, sceneLights } from "../lights";

describe("lights: catalog", () => {
  it("lists the four lamp types", () => {
    expect(LIGHTS.map((item) => item.key)).toEqual(["point", "spot", "sun", "ambient"]);
    LIGHTS.forEach((item) => expect(item.label).toBeTruthy());
  });

  it("defines slider ranges for every lamp", () => {
    expect(LIGHT_RANGES).toEqual({
      point: { max: 200, step: 1 },
      spot: { max: 300, step: 1 },
      sun: { max: 10, step: 0.1 },
      ambient: { max: 5, step: 0.05 },
    });
  });
});

describe("lights: createLight", () => {
  it("builds a point lamp as a named group with a hidden light", () => {
    const group = createLight("point");
    expect(group.isGroup).toBe(true);
    expect(group.name).toBe("Point light");
    expect(group.userData.studioKind).toBe("light");
    expect(group.userData.studioLight).toBe("point");
    const light = lightOf(group);
    expect(light.isPointLight).toBe(true);
    expect(light.position.toArray()).toEqual([0, 2.2, 0]);
    expect(light.intensity).toBe(32);
    expect(light.distance).toBe(0);
    expect(light.decay).toBe(2);
    expect(light.castShadow).toBe(true);
    expect(light.shadow.mapSize.width).toBe(1024);
    expect(light.shadow.mapSize.height).toBe(1024);
    expect(light.userData.studioHelper).toBe(true);
  });

  it("builds a spot lamp with a target at the origin", () => {
    const group = createLight("spot");
    expect(group.name).toBe("Spot light");
    expect(group.userData.studioLight).toBe("spot");
    const light = lightOf(group);
    expect(light.isSpotLight).toBe(true);
    expect(light.position.toArray()).toEqual([0, 3.2, 1.6]);
    expect(light.intensity).toBe(70);
    expect(light.angle).toBeCloseTo(Math.PI / 7, 6);
    expect(light.penumbra).toBe(0.4);
    expect(light.decay).toBe(2);
    expect(light.target.position.toArray()).toEqual([0, 0, 0]);
    expect(light.target.userData.studioHelper).toBe(true);
    expect(light.castShadow).toBe(true);
    expect(light.shadow.camera.near).toBe(0.5);
    expect(light.shadow.camera.far).toBe(40);
    expect(light.shadow.mapSize.width).toBe(1024);
  });

  it("builds a sun lamp with a fitted orthographic shadow camera", () => {
    const group = createLight("sun");
    expect(group.name).toBe("Sun light");
    expect(group.userData.studioLight).toBe("sun");
    const light = lightOf(group);
    expect(light.isDirectionalLight).toBe(true);
    expect(light.position.toArray()).toEqual([2.6, 5, 3]);
    expect(light.intensity).toBe(2.6);
    expect(light.target.position.toArray()).toEqual([0, 0, 0]);
    expect(light.castShadow).toBe(true);
    expect(light.shadow.mapSize.width).toBe(2048);
    expect(light.shadow.camera.left).toBe(-9);
    expect(light.shadow.camera.right).toBe(9);
    expect(light.shadow.camera.top).toBe(9);
    expect(light.shadow.camera.bottom).toBe(-9);
    expect(light.shadow.camera.near).toBe(0.5);
    expect(light.shadow.camera.far).toBe(40);
  });

  it("builds an ambient lamp without shadows", () => {
    const group = createLight("ambient");
    expect(group.name).toBe("Ambient light");
    expect(group.userData.studioLight).toBe("ambient");
    const light = lightOf(group);
    expect(light.isAmbientLight).toBe(true);
    expect(light.intensity).toBe(1.1);
    expect(light.castShadow).toBeFalsy();
  });

  it("falls back to a point lamp for an unknown key", () => {
    const group = createLight("unknown");
    expect(group.name).toBe("Point light");
    expect(group.userData.studioLight).toBe("point");
  });

  it("gives every shadow-casting lamp a small positive bias and a normal bias", () => {
    // Positive bias stops light leaking along the floor as bright lines.
    ["point", "spot", "sun"].forEach((key) => {
      const light = lightOf(createLight(key));
      expect(light.shadow.bias).toBe(0.0003);
      expect(light.shadow.normalBias).toBe(0.02);
    });
  });
});

describe("lights: lookup helpers", () => {
  it("lightOf finds the real light inside a lamp group", () => {
    const group = createLight("spot");
    expect(lightOf(group)).toBe(lightOf(group));
    expect(lightOf(group).isLight).toBe(true);
    expect(lightOf(new THREE.Group())).toBeNull();
    expect(lightOf(null)).toBeNull();
  });

  it("sceneLights lists every non-ambient light in the scene", () => {
    const root = new THREE.Group();
    root.add(createLight("point"));
    root.add(createLight("spot"));
    root.add(createLight("sun"));
    root.add(createLight("ambient"));
    const lights = sceneLights(root);
    expect(lights).toHaveLength(3);
    expect(lights.some((light) => light.isAmbientLight)).toBe(false);
    expect(lights.some((light) => light.isPointLight)).toBe(true);
    expect(lights.some((light) => light.isSpotLight)).toBe(true);
    expect(lights.some((light) => light.isDirectionalLight)).toBe(true);
  });

  it("sceneLights returns an empty list for an empty or missing root", () => {
    expect(sceneLights(new THREE.Group())).toEqual([]);
    expect(sceneLights(null)).toEqual([]);
  });
});
