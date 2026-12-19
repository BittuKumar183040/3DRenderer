import { createContext, useContext } from "react";

/**
 * Scene command layer.
 *
 * Every scene mutation the studio offers is also reachable through one JSON
 * command, so a chat / LLM panel can build and edit scenes without touching
 * React state directly. The page provides a controller built from its own
 * handlers through `SceneCommandContext`; any panel rendered inside the studio
 * shell can call `useSceneCommands().execute(command)`.
 *
 * Supported commands (all fields optional unless noted):
 *
 *   { type: "add", kind: "mesh" | "light" | "curve" | "text" | "model",
 *     key?: "cube" | "sphere" | … | "point" | "spot" | "sun" | "ambient" |
 *             "bezier" | "helix" | "wave" | "circle",
 *     value?: "Hello", params?: {…}, item?: <library entry>,
 *     position?: [x, y, z] }
 *   { type: "select", names: ["Cube"] }        // empty list clears
 *   { type: "transform", position?, rotation?, scale? }   // selection
 *   { type: "rename", name: "New name" }
 *   { type: "delete" } | { type: "duplicate" } | { type: "copy" } |
 *   { type: "paste" } | { type: "hide" } | { type: "show" } |
 *   { type: "isolate", value?: boolean } | { type: "focus" } |
 *   { type: "group" } | { type: "ungroup" } |
 *   { type: "boolean", operation: "union" | "subtract" | "intersect" } |
 *   { type: "moveToCursor" } | { type: "dropToGround" } | { type: "align" }
 *   { type: "cursor", position?: [x, y, z], to?: "origin" | "selection" | "view" }
 *   { type: "view", grid?, helpers?, wireframe?, autoRotate?, isolate?,
 *     cursor?, camera?: "iso" | "front" | "top" | "right", reset?: true }
 *   { type: "build", plan }   // validated plan from ai/sceneSpec.js
 *   { type: "animate", playing?: boolean }   // play or pause template spin
 *   { type: "describe" }
 *
 * `execute` returns { ok, message, data? } so a chat agent can report back.
 */
export function createSceneController(handlers) {
  const run = (type, action) => {
    try {
      const message = action();
      return { ok: true, type, message: message || `${type} done` };
    } catch (error) {
      return { ok: false, type, message: error?.message || `${type} failed` };
    }
  };

  const execute = (command) => {
    if (!command || typeof command !== "object") {
      return { ok: false, message: "A command object is required." };
    }
    const type = String(command.type || "").trim();

    switch (type) {
      case "add": {
        const kind = command.kind || "mesh";
        if (kind === "mesh") return run(type, () => handlers.addMesh(command));
        if (kind === "light") return run(type, () => handlers.addLight(command));
        if (kind === "curve") return run(type, () => handlers.addCurve(command));
        if (kind === "text") return run(type, () => handlers.addText(command));
        if (kind === "model") return run(type, () => handlers.addModel(command));
        return { ok: false, message: `Unknown add kind “${kind}”.` };
      }
      case "select":
        return run(type, () => handlers.selectByName(command.names || command.name));
      case "transform":
        return run(type, () => handlers.transformSelection(command));
      case "rename":
        return run(type, () => handlers.renameSelection(command.name));
      case "delete":
        return run(type, () => handlers.deleteSelection());
      case "duplicate":
        return run(type, () => handlers.duplicateSelection());
      case "copy":
        return run(type, () => handlers.copySelection());
      case "paste":
        return run(type, () => handlers.pasteClipboard());
      case "hide":
        return run(type, () => handlers.hideSelection());
      case "show":
        return run(type, () => handlers.showSelection());
      case "isolate":
        return run(type, () => handlers.setIsolate(command.value));
      case "focus":
        return run(type, () => handlers.focusSelection());
      case "group":
        return run(type, () => handlers.groupSelection());
      case "ungroup":
        return run(type, () => handlers.ungroupSelection());
      case "boolean":
        return run(type, () => handlers.booleanSelection(command.operation));
      case "moveToCursor":
        return run(type, () => handlers.moveToCursor());
      case "dropToGround":
        return run(type, () => handlers.dropToGround());
      case "align":
        return run(type, () => handlers.alignSelection());
      case "cursor":
        return run(type, () => handlers.cursor(command));
      case "view":
        return run(type, () => handlers.view(command));
      case "build":
        return run(type, () => handlers.buildPlan(command.plan));
      case "animate":
        return run(type, () => handlers.animate(command));
      case "describe":
        return { ok: true, type, message: "Scene summary", data: handlers.describe() };
      default:
        return { ok: false, message: `Unknown command “${type}”.` };
    }
  };

  return {
    execute,
    executeAll: (commands = []) => commands.map(execute),
    describe: () => handlers.describe(),
  };
}

export const SceneCommandContext = createContext(null);

/** Scene controller for chat / automation panels rendered inside the studio. */
export function useSceneCommands() {
  return useContext(SceneCommandContext);
}
