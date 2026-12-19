import { describe, expect, it, vi } from "vitest";
import { createSceneController, SceneCommandContext, useSceneCommands } from "../sceneCommands";
import { renderHook } from "@testing-library/react";
import { createElement } from "react";

function makeHandlers() {
  const names = [
    "addMesh",
    "addLight",
    "addCurve",
    "addText",
    "addModel",
    "selectByName",
    "transformSelection",
    "renameSelection",
    "deleteSelection",
    "duplicateSelection",
    "copySelection",
    "pasteClipboard",
    "hideSelection",
    "showSelection",
    "setIsolate",
    "focusSelection",
    "groupSelection",
    "ungroupSelection",
    "booleanSelection",
    "moveToCursor",
    "dropToGround",
    "alignSelection",
    "cursor",
    "view",
    "buildPlan",
    "animate",
    "describe",
  ];
  const handlers = {};
  names.forEach((name) => {
    handlers[name] = vi.fn(() => `${name} ok`);
  });
  handlers.describe = vi.fn(() => ({ objects: ["Cube"] }));
  return handlers;
}

describe("sceneCommands: createSceneController", () => {
  it("rejects a missing or non-object command", () => {
    const controller = createSceneController(makeHandlers());
    expect(controller.execute(null)).toEqual({ ok: false, message: "A command object is required." });
    expect(controller.execute(undefined).ok).toBe(false);
    expect(controller.execute("add").ok).toBe(false);
    expect(controller.execute(42).ok).toBe(false);
  });

  it("rejects an unknown command type", () => {
    const controller = createSceneController(makeHandlers());
    const result = controller.execute({ type: "explode" });
    expect(result).toEqual({ ok: false, message: "Unknown command “explode”." });
  });

  it("trims the command type", () => {
    const handlers = makeHandlers();
    const controller = createSceneController(handlers);
    expect(controller.execute({ type: "  delete  " }).ok).toBe(true);
    expect(handlers.deleteSelection).toHaveBeenCalled();
  });

  it("routes every add kind to its handler", () => {
    const handlers = makeHandlers();
    const controller = createSceneController(handlers);
    const mesh = { type: "add", kind: "mesh", key: "cube" };
    const light = { type: "add", kind: "light", key: "point" };
    const curve = { type: "add", kind: "curve", key: "helix" };
    const text = { type: "add", kind: "text", value: "Hi" };
    const model = { type: "add", kind: "model", item: { key: "frame" } };
    controller.execute(mesh);
    controller.execute(light);
    controller.execute(curve);
    controller.execute(text);
    controller.execute(model);
    expect(handlers.addMesh).toHaveBeenCalledWith(mesh);
    expect(handlers.addLight).toHaveBeenCalledWith(light);
    expect(handlers.addCurve).toHaveBeenCalledWith(curve);
    expect(handlers.addText).toHaveBeenCalledWith(text);
    expect(handlers.addModel).toHaveBeenCalledWith(model);
  });

  it("defaults the add kind to mesh", () => {
    const handlers = makeHandlers();
    const controller = createSceneController(handlers);
    controller.execute({ type: "add", key: "sphere" });
    expect(handlers.addMesh).toHaveBeenCalledWith({ type: "add", key: "sphere" });
  });

  it("rejects an unknown add kind", () => {
    const controller = createSceneController(makeHandlers());
    expect(controller.execute({ type: "add", kind: "dragon" })).toEqual({
      ok: false,
      message: "Unknown add kind “dragon”.",
    });
  });

  it("selects by names or by a single name", () => {
    const handlers = makeHandlers();
    const controller = createSceneController(handlers);
    controller.execute({ type: "select", names: ["Cube", "Sphere"] });
    expect(handlers.selectByName).toHaveBeenLastCalledWith(["Cube", "Sphere"]);
    controller.execute({ type: "select", name: "Cube" });
    expect(handlers.selectByName).toHaveBeenLastCalledWith("Cube");
    controller.execute({ type: "select" });
    expect(handlers.selectByName).toHaveBeenLastCalledWith(undefined);
  });

  it("routes every selection and scene command", () => {
    const handlers = makeHandlers();
    const controller = createSceneController(handlers);
    const cases = [
      [{ type: "transform", position: [1, 2, 3] }, "transformSelection", { type: "transform", position: [1, 2, 3] }],
      [{ type: "rename", name: "Box" }, "renameSelection", "Box"],
      [{ type: "delete" }, "deleteSelection", undefined],
      [{ type: "duplicate" }, "duplicateSelection", undefined],
      [{ type: "copy" }, "copySelection", undefined],
      [{ type: "paste" }, "pasteClipboard", undefined],
      [{ type: "hide" }, "hideSelection", undefined],
      [{ type: "show" }, "showSelection", undefined],
      [{ type: "isolate", value: true }, "setIsolate", true],
      [{ type: "focus" }, "focusSelection", undefined],
      [{ type: "group" }, "groupSelection", undefined],
      [{ type: "ungroup" }, "ungroupSelection", undefined],
      [{ type: "boolean", operation: "union" }, "booleanSelection", "union"],
      [{ type: "moveToCursor" }, "moveToCursor", undefined],
      [{ type: "dropToGround" }, "dropToGround", undefined],
      [{ type: "align" }, "alignSelection", undefined],
      [{ type: "animate", playing: true }, "animate", { type: "animate", playing: true }],
      [{ type: "animate" }, "animate", { type: "animate" }],
    ];
    cases.forEach(([command, handler, arg]) => {
      const result = controller.execute(command);
      expect(result.ok).toBe(true);
      expect(result.type).toBe(command.type);
      if (arg === undefined) expect(handlers[handler]).toHaveBeenCalled();
      else expect(handlers[handler]).toHaveBeenCalledWith(arg);
    });
  });

  it("routes cursor, view and build commands with their payload", () => {
    const handlers = makeHandlers();
    const controller = createSceneController(handlers);
    const cursor = { type: "cursor", position: [1, 0, 2] };
    const view = { type: "view", camera: "iso", grid: false };
    const plan = { name: "Tower", nodes: [{ id: "a", mesh: "cube" }] };
    controller.execute(cursor);
    controller.execute(view);
    controller.execute({ type: "build", plan });
    expect(handlers.cursor).toHaveBeenCalledWith(cursor);
    expect(handlers.view).toHaveBeenCalledWith(view);
    expect(handlers.buildPlan).toHaveBeenCalledWith(plan);
  });

  it("returns the scene summary for describe", () => {
    const handlers = makeHandlers();
    const controller = createSceneController(handlers);
    expect(controller.execute({ type: "describe" })).toEqual({
      ok: true,
      type: "describe",
      message: "Scene summary",
      data: { objects: ["Cube"] },
    });
    expect(controller.describe()).toEqual({ objects: ["Cube"] });
  });

  it("uses the handler message when one is returned", () => {
    const handlers = makeHandlers();
    handlers.deleteSelection.mockReturnValue("Deleted 2 objects");
    const controller = createSceneController(handlers);
    expect(controller.execute({ type: "delete" })).toEqual({
      ok: true,
      type: "delete",
      message: "Deleted 2 objects",
    });
  });

  it("falls back to a default message when the handler returns nothing", () => {
    const handlers = makeHandlers();
    handlers.focusSelection.mockReturnValue(undefined);
    const controller = createSceneController(handlers);
    expect(controller.execute({ type: "focus" })).toEqual({
      ok: true,
      type: "focus",
      message: "focus done",
    });
  });

  it("turns a handler error into a failed result", () => {
    const handlers = makeHandlers();
    handlers.deleteSelection.mockImplementation(() => {
      throw new Error("Nothing is selected.");
    });
    const controller = createSceneController(handlers);
    expect(controller.execute({ type: "delete" })).toEqual({
      ok: false,
      type: "delete",
      message: "Nothing is selected.",
    });
  });

  it("uses a generic message when the thrown value has no message", () => {
    const handlers = makeHandlers();
    handlers.groupSelection.mockImplementation(() => {
      throw "boom";
    });
    const controller = createSceneController(handlers);
    expect(controller.execute({ type: "group" })).toEqual({
      ok: false,
      type: "group",
      message: "group failed",
    });
  });

  it("executeAll runs every command in order and returns each result", () => {
    const handlers = makeHandlers();
    const controller = createSceneController(handlers);
    const results = controller.executeAll([
      { type: "add", kind: "mesh", key: "cube" },
      { type: "rename", name: "Box" },
      { type: "nope" },
    ]);
    expect(results).toHaveLength(3);
    expect(results.map((result) => result.ok)).toEqual([true, true, false]);
    expect(handlers.addMesh).toHaveBeenCalledTimes(1);
    expect(handlers.renameSelection).toHaveBeenCalledWith("Box");
  });

  it("executeAll returns an empty list for missing input", () => {
    const controller = createSceneController(makeHandlers());
    expect(controller.executeAll()).toEqual([]);
    expect(controller.executeAll([])).toEqual([]);
  });
});

describe("sceneCommands: useSceneCommands", () => {
  it("returns null outside a provider", () => {
    const { result } = renderHook(() => useSceneCommands());
    expect(result.current).toBeNull();
  });

  it("returns the controller from the nearest provider", () => {
    const controller = createSceneController(makeHandlers());
    const wrapper = ({ children }) =>
      createElement(SceneCommandContext.Provider, { value: controller }, children);
    const { result } = renderHook(() => useSceneCommands(), { wrapper });
    expect(result.current).toBe(controller);
  });
});
