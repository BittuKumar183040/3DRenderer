import { describe, expect, it } from "vitest";
import * as THREE from "three";
import {
  TEXT_FONTS,
  TEXT_FONT_KEYS,
  TEXT_DEFAULTS,
  normalizeTextParams,
  createText,
  rebuildText,
  preloadTypeface,
} from "../texts";

const boundsOf = (mesh) => {
  mesh.geometry.computeBoundingBox();
  return mesh.geometry.boundingBox;
};

describe("texts: catalog", () => {
  it("lists the available fonts with unique keys", () => {
    expect(TEXT_FONTS.length).toBeGreaterThanOrEqual(11);
    expect(new Set(TEXT_FONT_KEYS).size).toBe(TEXT_FONT_KEYS.length);
    expect(TEXT_FONT_KEYS).toContain("roboto");
    expect(TEXT_FONT_KEYS).toContain("oswald");
    TEXT_FONTS.forEach((font) => {
      expect(font.label).toBeTruthy();
      expect(typeof font.bold).toBe("boolean");
    });
  });
});

describe("texts: normalizeTextParams", () => {
  it("returns the defaults for empty input", () => {
    expect(normalizeTextParams()).toEqual(TEXT_DEFAULTS);
    expect(normalizeTextParams({})).toEqual(TEXT_DEFAULTS);
  });

  it("accepts a bare string", () => {
    expect(normalizeTextParams("Hello").value).toBe("Hello");
    expect(normalizeTextParams("Hello").font).toBe("roboto");
  });

  it("keeps valid options", () => {
    const params = normalizeTextParams({
      value: "Studio",
      font: "oswald",
      bold: true,
      italic: true,
      underline: true,
      size: 2,
      depth: 0.5,
      curveSegments: 10,
      bevel: 0.1,
    });
    expect(params).toEqual({
      value: "Studio",
      font: "oswald",
      bold: true,
      italic: true,
      underline: true,
      size: 2,
      depth: 0.5,
      curveSegments: 10,
      bevel: 0.1,
    });
  });

  it("falls back to roboto for an unknown font", () => {
    expect(normalizeTextParams({ font: "comic-sans" }).font).toBe("roboto");
  });

  it("clamps size, depth, curve segments and bevel", () => {
    expect(normalizeTextParams({ size: 100, depth: 100, curveSegments: 100, bevel: 100 })).toMatchObject({
      size: 6,
      depth: 2,
      curveSegments: 24,
      bevel: 0.2,
    });
    expect(normalizeTextParams({ size: 0, depth: 0, curveSegments: 0, bevel: -1 })).toMatchObject({
      size: 0.1,
      depth: 0.01,
      curveSegments: 1,
      bevel: 0,
    });
  });

  it("rounds curve segments", () => {
    expect(normalizeTextParams({ curveSegments: 7.6 }).curveSegments).toBe(8);
  });

  it("falls back to defaults for non-numeric values", () => {
    expect(normalizeTextParams({ size: "abc", depth: undefined, bevel: "abc" })).toMatchObject({
      size: TEXT_DEFAULTS.size,
      depth: TEXT_DEFAULTS.depth,
      bevel: TEXT_DEFAULTS.bevel,
    });
  });

  it("treats null as zero and clamps it to the minimum", () => {
    expect(normalizeTextParams({ depth: null }).depth).toBe(0.01);
  });

  it("replaces an empty value with Text and limits the length", () => {
    expect(normalizeTextParams({ value: "" }).value).toBe("Text");
    expect(normalizeTextParams({ value: "   " }).value).toBe("   ");
    expect(normalizeTextParams({ value: "x".repeat(500) }).value).toHaveLength(120);
  });

  it("coerces flags to booleans", () => {
    expect(normalizeTextParams({ bold: 1, italic: 0, underline: "yes" })).toMatchObject({
      bold: true,
      italic: false,
      underline: true,
    });
  });
});

describe("texts: createText", () => {
  it("builds a named extruded text mesh resting on the ground", async () => {
    const mesh = await createText("Hi");
    expect(mesh.isMesh).toBe(true);
    expect(mesh.name).toBe("Hi");
    expect(mesh.castShadow).toBe(true);
    expect(mesh.receiveShadow).toBe(true);
    expect(mesh.userData.studioKind).toBe("text");
    expect(mesh.userData.studioText.value).toBe("Hi");
    expect(mesh.geometry.attributes.position.count).toBeGreaterThan(0);
    const box = boundsOf(mesh);
    expect(box.min.y).toBeCloseTo(0, 5);
    expect((box.min.x + box.max.x) / 2).toBeCloseTo(0, 5);
    expect((box.min.z + box.max.z) / 2).toBeCloseTo(0, 5);
  });

  it("adds an underline child only when underline is on", async () => {
    const plain = await createText({ value: "Hi", underline: false });
    expect(plain.children).toHaveLength(0);
    const underlined = await createText({ value: "Hi", underline: true });
    expect(underlined.children).toHaveLength(1);
    const rule = underlined.children[0];
    expect(rule.name).toBe("Underline");
    expect(rule.userData.studioUnderline).toBe(true);
    expect(rule.userData.studioHelper).toBe(true);
    expect(rule.castShadow).toBe(true);
  });

  it("supports a different font and bold weight", async () => {
    const mesh = await createText({ value: "Hi", font: "oswald", bold: true });
    expect(mesh.userData.studioText.font).toBe("oswald");
    expect(mesh.userData.studioText.bold).toBe(true);
    expect(mesh.geometry.attributes.position.count).toBeGreaterThan(0);
  });

  it("slants the geometry sideways when italic is on", async () => {
    const upright = await createText({ value: "Hi", italic: false });
    const italic = await createText({ value: "Hi", italic: true });
    const a = upright.geometry.attributes.position;
    const b = italic.geometry.attributes.position;
    expect(b.count).toBe(a.count);
    // The top of the letters leans sideways, so the width changes.
    upright.geometry.computeBoundingBox();
    italic.geometry.computeBoundingBox();
    const widthA = upright.geometry.boundingBox.max.x - upright.geometry.boundingBox.min.x;
    const widthB = italic.geometry.boundingBox.max.x - italic.geometry.boundingBox.min.x;
    expect(widthB).toBeGreaterThan(widthA + 0.05);
  });
});

describe("texts: rebuildText", () => {
  it("updates the letters and the stored parameters in place", async () => {
    const mesh = await createText("Hi");
    const material = mesh.material;
    await rebuildText(mesh, { value: "Hello", size: 1.5 });
    expect(mesh.userData.studioText.value).toBe("Hello");
    expect(mesh.userData.studioText.size).toBe(1.5);
    expect(mesh.material).toBe(material);
    expect(mesh.name).toBe("Hi");
    const box = boundsOf(mesh);
    expect(box.min.y).toBeCloseTo(0, 5);
  });

  it("adds and removes the underline child", async () => {
    const mesh = await createText("Hi");
    await rebuildText(mesh, { underline: true });
    expect(mesh.children.filter((child) => child.userData.studioUnderline)).toHaveLength(1);
    await rebuildText(mesh, { underline: true });
    expect(mesh.children.filter((child) => child.userData.studioUnderline)).toHaveLength(1);
    await rebuildText(mesh, { underline: false });
    expect(mesh.children.filter((child) => child.userData.studioUnderline)).toHaveLength(0);
  });

  it("keeps stored options that are not passed again", async () => {
    const mesh = await createText({ value: "Hi", font: "oswald", bold: true });
    await rebuildText(mesh, { value: "Bye" });
    expect(mesh.userData.studioText).toMatchObject({ value: "Bye", font: "oswald", bold: true });
  });
});

describe("texts: preloadTypeface", () => {
  it("resolves for a known font and falls back to roboto for an unknown one", async () => {
    const roboto = await preloadTypeface("roboto");
    expect(roboto).toBeTruthy();
    expect(roboto.isFont).toBe(true);
    const fallback = await preloadTypeface("does-not-exist");
    expect(fallback).toBe(roboto);
  });
});
