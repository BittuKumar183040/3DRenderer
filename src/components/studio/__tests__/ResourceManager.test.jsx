import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import ResourceManager from "../ResourceManager";
import STUDIO_LIBRARY from "../library";
import { PRIMITIVES } from "../primitives";
import { LIGHTS } from "../lights";
import { CURVES } from "../curves";
import STUDIO_TEMPLATES from "../templates";

function setup(overrides = {}) {
  const handlers = {
    onInsert: vi.fn(),
    onPrimitive: vi.fn(),
    onLight: vi.fn(),
    onCurve: vi.fn(),
    onText: vi.fn(),
    onFiles: vi.fn(),
    onPick: vi.fn(),
    onTemplate: vi.fn(),
  };
  const props = { models: [{ name: "Cube" }, { name: "Sphere" }], ...handlers, ...overrides };
  render(<ResourceManager {...props} />);
  return handlers;
}

describe("ResourceManager", () => {
  it("shows the model count and the five tabs", () => {
    setup();
    expect(screen.getByRole("region", { name: "Resource manager" })).toBeInTheDocument();
    expect(screen.getByRole("tablist", { name: "Add object" })).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
    expect(screen.getAllByRole("tab").map((tab) => tab.textContent.trim())).toEqual([
      "Models",
      "Meshes",
      "Lights",
      "Text",
      "Curves",
    ]);
    expect(screen.getByRole("tab", { name: "Models" })).toHaveAttribute("aria-selected", "true");
  });

  it("opens the upload picker from the Models tab", () => {
    const handlers = setup();
    fireEvent.click(screen.getByText("Upload model"));
    expect(handlers.onPick).toHaveBeenCalledTimes(1);
  });

  it("expands the library and inserts a ready-made model", () => {
    const handlers = setup();
    const toggle = screen.getByRole("button", { name: /Pick from library/i });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Studio frame")).not.toBeInTheDocument();
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    STUDIO_LIBRARY.forEach((item) => {
      expect(screen.getByRole("button", { name: item.name })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole("button", { name: "Studio frame" }));
    expect(handlers.onInsert).toHaveBeenCalledWith(STUDIO_LIBRARY[0]);
  });

  it("collapses the library again", () => {
    setup();
    const toggle = screen.getByRole("button", { name: /Pick from library/i });
    fireEvent.click(toggle);
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Studio frame")).not.toBeInTheDocument();
  });

  it("expands templates and builds the rescue helicopter plan", () => {
    const handlers = setup();
    const toggle = screen.getByRole("button", { name: /Start from a template/i });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("button", { name: "Rescue helicopter" })).not.toBeInTheDocument();
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    const button = screen.getByRole("button", { name: "Rescue helicopter" });
    expect(button).toHaveAttribute("title", STUDIO_TEMPLATES[0].description);
    fireEvent.click(button);
    expect(handlers.onTemplate).toHaveBeenCalledTimes(1);
    expect(handlers.onTemplate).toHaveBeenCalledWith(STUDIO_TEMPLATES[0]);
  });

  it("lists the playground template and sends it through the same callback", () => {
    const handlers = setup();
    fireEvent.click(screen.getByRole("button", { name: /Start from a template/i }));
    const button = screen.getByRole("button", { name: "Playground" });
    expect(button).toHaveAttribute("title", STUDIO_TEMPLATES[1].description);
    fireEvent.click(button);
    expect(handlers.onTemplate).toHaveBeenCalledWith(STUDIO_TEMPLATES[1]);
  });

  it("collapses the template list again", () => {
    setup();
    const toggle = screen.getByRole("button", { name: /Start from a template/i });
    fireEvent.click(toggle);
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("button", { name: "Rescue helicopter" })).not.toBeInTheDocument();
  });

  it("passes dropped files to onFiles", () => {
    const handlers = setup();
    const drop = screen.getByText("Upload model").closest("button");
    const file = new File(["abc"], "model.glb", { type: "model/gltf-binary" });
    fireEvent.drop(drop, { dataTransfer: { files: [file], types: ["Files"] } });
    expect(handlers.onFiles).toHaveBeenCalledWith([file]);
  });

  it("ignores drops that do not contain files", () => {
    const handlers = setup();
    const drop = screen.getByText("Upload model").closest("button");
    fireEvent.drop(drop, { dataTransfer: { files: [], types: ["text/plain"] } });
    expect(handlers.onFiles).toHaveBeenCalledWith([]);
  });

  it("highlights the drop zone while files are dragged over it", () => {
    setup();
    const drop = screen.getByText("Upload model").closest("button");
    fireEvent.dragEnter(drop, { dataTransfer: { types: ["Files"] } });
    expect(drop).toHaveClass("is-drag");
    fireEvent.dragLeave(drop, { dataTransfer: { types: ["Files"] } });
    expect(drop).not.toHaveClass("is-drag");
  });

  it("lists every basic mesh and sends the picked one", () => {
    const handlers = setup();
    fireEvent.click(screen.getByRole("tab", { name: "Meshes" }));
    expect(screen.getByRole("tab", { name: "Meshes" })).toHaveAttribute("aria-selected", "true");
    const pane = screen.getByRole("tabpanel", { name: "Add object" });
    PRIMITIVES.forEach((item) => {
      expect(within(pane).getByRole("button", { name: item.label })).toBeInTheDocument();
    });
    expect(within(pane).getAllByRole("button")).toHaveLength(PRIMITIVES.length);
    fireEvent.click(within(pane).getByRole("button", { name: "Plane" }));
    expect(handlers.onPrimitive).toHaveBeenCalledWith({ key: "plane", label: "Plane" });
  });

  it("lists every lamp and sends the picked one", () => {
    const handlers = setup();
    fireEvent.click(screen.getByRole("tab", { name: "Lights" }));
    const pane = screen.getByRole("tabpanel", { name: "Add object" });
    LIGHTS.forEach((item) => {
      expect(within(pane).getByRole("button", { name: item.label })).toBeInTheDocument();
    });
    fireEvent.click(within(pane).getByRole("button", { name: "Point" }));
    expect(handlers.onLight).toHaveBeenCalledWith({ key: "point", label: "Point" });
  });

  it("lists every curve and sends the picked one", () => {
    const handlers = setup();
    fireEvent.click(screen.getByRole("tab", { name: "Curves" }));
    const pane = screen.getByRole("tabpanel", { name: "Add object" });
    CURVES.forEach((item) => {
      expect(within(pane).getByRole("button", { name: item.label })).toBeInTheDocument();
    });
    fireEvent.click(within(pane).getByRole("button", { name: "Helix" }));
    expect(handlers.onCurve).toHaveBeenCalledWith({ key: "helix", label: "Helix" });
  });

  it("adds typed text with the Text tab", () => {
    const handlers = setup();
    fireEvent.click(screen.getByRole("tab", { name: "Text" }));
    const input = screen.getByLabelText("Text to add");
    expect(input).toHaveValue("Text");
    fireEvent.change(input, { target: { value: "  Hello world  " } });
    fireEvent.click(screen.getByRole("button", { name: "Add" }));
    expect(handlers.onText).toHaveBeenCalledWith("Hello world");
  });

  it("falls back to the default text when the input is empty", () => {
    const handlers = setup();
    fireEvent.click(screen.getByRole("tab", { name: "Text" }));
    fireEvent.change(screen.getByLabelText("Text to add"), { target: { value: "   " } });
    fireEvent.submit(screen.getByLabelText("Text to add").closest("form"));
    expect(handlers.onText).toHaveBeenCalledWith("Text");
  });
});
