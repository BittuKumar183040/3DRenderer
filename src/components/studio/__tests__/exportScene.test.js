import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as THREE from "three";
import { EXPORT_FORMATS, slug, exportObjects, captureViewport } from "../exportScene";

const cube = () => {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshStandardMaterial({ color: "#ff0000" })
  );
  mesh.name = "Cube";
  return mesh;
};

const blobText = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsText(blob);
  });

let downloads;
let clickSpy;
let createSpy;

beforeEach(() => {
  downloads = [];
  createSpy = vi.spyOn(URL, "createObjectURL").mockImplementation((blob) => {
    downloads.push(blob);
    return `blob:mock-${downloads.length}`;
  });
  vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
  clickSpy = vi
    .spyOn(HTMLAnchorElement.prototype, "click")
    .mockImplementation(function click() {
      this.dataset.clicked = "true";
    });
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("exportScene: formats and slug", () => {
  it("lists the five export formats", () => {
    expect(EXPORT_FORMATS.map((format) => format.id)).toEqual(["glb", "gltf", "obj", "stl", "ply"]);
    EXPORT_FORMATS.forEach((format) => {
      expect(format.label).toBeTruthy();
      expect(format.title).toBeTruthy();
      expect(format.mime).toBeTruthy();
    });
  });

  it("slugifies a scene name", () => {
    expect(slug("My Model")).toBe("my-model");
    expect(slug("Studio Frame.glb")).toBe("studio-frame");
    expect(slug("A_B-c")).toBe("a_b-c");
    expect(slug("  Hello   World  ")).toBe("hello-world");
  });

  it("falls back to studio for an empty or symbol-only name", () => {
    expect(slug("")).toBe("studio");
    expect(slug("   ")).toBe("studio");
    expect(slug("!!!")).toBe("studio");
    expect(slug(null)).toBe("studio");
    expect(slug(undefined)).toBe("studio");
  });
});

describe("exportScene: exportObjects", () => {
  it("rejects an empty object list", async () => {
    await expect(exportObjects([], "obj")).rejects.toThrow("nothing to export");
    await expect(exportObjects([null, undefined], "obj")).rejects.toThrow("nothing to export");
  });

  it("rejects an unknown format", async () => {
    await expect(exportObjects([cube()], "fbx")).rejects.toThrow("fbx is not an export format");
  });

  it("exports OBJ geometry and downloads it", async () => {
    const filename = await exportObjects([cube()], "obj", "My Model");
    expect(filename).toBe("my-model.obj");
    expect(downloads).toHaveLength(1);
    expect(downloads[0].type).toBe("text/plain");
    const text = await blobText(downloads[0]);
    expect(text).toContain("v ");
    expect(text).toContain("f ");
    expect(clickSpy).toHaveBeenCalledTimes(1);
  });

  it("exports binary STL", async () => {
    const filename = await exportObjects([cube()], "stl");
    expect(filename).toBe("studio.stl");
    expect(downloads[0].type).toBe("model/stl");
    expect(downloads[0].size).toBeGreaterThan(80);
  });

  it("exports binary PLY", async () => {
    const filename = await exportObjects([cube()], "ply");
    expect(filename).toBe("studio.ply");
    expect(downloads[0].type).toBe("application/octet-stream");
    expect(downloads[0].size).toBeGreaterThan(0);
  });

  it("exports GLTF JSON with the asset version", async () => {
    const filename = await exportObjects([cube()], "gltf");
    expect(filename).toBe("studio.gltf");
    expect(downloads[0].type).toBe("model/gltf+json");
    const json = JSON.parse(await blobText(downloads[0]));
    expect(json.asset.version).toBe("2.0");
    expect(json.nodes.length).toBeGreaterThan(0);
  });

  it("exports binary GLB", async () => {
    const filename = await exportObjects([cube()], "glb");
    expect(filename).toBe("studio.glb");
    expect(downloads[0].type).toBe("model/gltf-binary");
    expect(downloads[0].size).toBeGreaterThan(12);
  });

  it("bakes the world transform into the exported file", async () => {
    const mesh = cube();
    mesh.position.set(5, 0, 0);
    mesh.updateMatrixWorld(true);
    await exportObjects([mesh], "obj");
    const text = await blobText(downloads[0]);
    expect(text).toContain("v 4.5");
    expect(text).toContain("v 5.5");
  });

  it("exports several objects together", async () => {
    const a = cube();
    const b = cube();
    b.position.set(3, 0, 0);
    b.updateMatrixWorld(true);
    await exportObjects([a, b], "obj");
    const text = await blobText(downloads[0]);
    expect(text).toContain("v 2.5");
    expect(text).toContain("v 3.5");
  });
});

describe("exportScene: captureViewport", () => {
  it("throws when there is no viewport canvas", () => {
    document.body.innerHTML = "";
    expect(() => captureViewport()).toThrow("no viewport to capture");
  });

  it("saves the canvas as a PNG", async () => {
    document.body.innerHTML = '<div class="studio-page"><canvas></canvas></div>';
    const canvas = document.querySelector("canvas");
    canvas.toBlob = (callback) => callback(new Blob(["png"], { type: "image/png" }));
    const filename = await captureViewport("My Scene");
    expect(filename).toBe("my-scene-view.png");
    expect(downloads[0].type).toBe("image/png");
    expect(clickSpy).toHaveBeenCalled();
  });

  it("rejects when the canvas cannot be captured", async () => {
    document.body.innerHTML = '<div class="studio-shell"><canvas></canvas></div>';
    const canvas = document.querySelector("canvas");
    canvas.toBlob = (callback) => callback(null);
    await expect(captureViewport()).rejects.toThrow("could not be captured");
  });
});
