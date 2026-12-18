import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import ExportMenu from "../ExportMenu";
import { exportObjects, captureViewport, EXPORT_FORMATS } from "../exportScene";

vi.mock("../exportScene", async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    exportObjects: vi.fn(),
    captureViewport: vi.fn(),
  };
});

const objects = [{ name: "Cube" }, { name: "Sphere" }];

beforeEach(() => {
  exportObjects.mockReset();
  captureViewport.mockReset();
});

describe("ExportMenu", () => {
  it("starts closed and opens from the trigger", () => {
    render(<ExportMenu objects={objects} />);
    const trigger = screen.getByRole("button", { name: "Export" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });

  it("offers every export format", () => {
    render(<ExportMenu objects={objects} />);
    fireEvent.click(screen.getByRole("button", { name: "Export" }));
    EXPORT_FORMATS.forEach((format) => {
      const item = screen.getByRole("menuitem", { name: format.label });
      expect(item).toBeEnabled();
      expect(item).toHaveAttribute("title", format.title);
    });
  });

  it("shows the scope and object count", () => {
    render(<ExportMenu objects={objects} scope="Selection" />);
    fireEvent.click(screen.getByRole("button", { name: "Export" }));
    expect(screen.getByText("Selection · 2 objects")).toBeInTheDocument();
  });

  it("uses the singular for one object", () => {
    render(<ExportMenu objects={[objects[0]]} />);
    fireEvent.click(screen.getByRole("button", { name: "Export" }));
    expect(screen.getByText("Scene · 1 object")).toBeInTheDocument();
  });

  it("disables every format when there is nothing to export", () => {
    render(<ExportMenu objects={[]} />);
    fireEvent.click(screen.getByRole("button", { name: "Export" }));
    EXPORT_FORMATS.forEach((format) => {
      expect(screen.getByRole("menuitem", { name: format.label })).toBeDisabled();
    });
  });

  it("exports the objects and reports the saved filename", async () => {
    exportObjects.mockResolvedValue("my-scene.obj");
    const onNotice = vi.fn();
    render(<ExportMenu objects={objects} name="My Scene" onNotice={onNotice} />);
    fireEvent.click(screen.getByRole("button", { name: "Export" }));
    await act(async () => {
      fireEvent.click(screen.getByRole("menuitem", { name: "OBJ" }));
    });
    expect(exportObjects).toHaveBeenCalledWith(objects, "obj", "My Scene");
    expect(onNotice).toHaveBeenCalledWith("Saved my-scene.obj");
    expect(screen.getByRole("button", { name: "Export" })).toHaveAttribute("aria-expanded", "false");
  });

  it("reports an export failure and keeps the menu open", async () => {
    exportObjects.mockRejectedValue(new Error("disk full"));
    const onNotice = vi.fn();
    render(<ExportMenu objects={objects} onNotice={onNotice} />);
    const trigger = screen.getByRole("button", { name: "Export" });
    fireEvent.click(trigger);
    await act(async () => {
      fireEvent.click(screen.getByRole("menuitem", { name: "GLB" }));
    });
    expect(onNotice).toHaveBeenCalledWith("Export failed — disk full");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
  });

  it("disables the formats while an export is running", async () => {
    let resolveExport;
    exportObjects.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveExport = resolve;
        })
    );
    render(<ExportMenu objects={objects} />);
    fireEvent.click(screen.getByRole("button", { name: "Export" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "OBJ" }));
    expect(screen.getByRole("menuitem", { name: "OBJ" })).toBeDisabled();
    expect(screen.getByRole("menuitem", { name: "STL" })).toBeDisabled();
    await act(async () => {
      resolveExport("studio.obj");
    });
    expect(exportObjects).toHaveBeenCalledTimes(1);
  });

  it("ignores a second export while one is running", async () => {
    let resolveExport;
    exportObjects.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveExport = resolve;
        })
    );
    render(<ExportMenu objects={objects} />);
    fireEvent.click(screen.getByRole("button", { name: "Export" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "OBJ" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "STL" }));
    expect(exportObjects).toHaveBeenCalledTimes(1);
    await act(async () => {
      resolveExport("studio.obj");
    });
  });

  it("shows the viewport capture only when asked", () => {
    const { rerender } = render(<ExportMenu objects={objects} />);
    fireEvent.click(screen.getByRole("button", { name: "Export" }));
    expect(screen.queryByRole("menuitem", { name: /Viewport PNG/ })).not.toBeInTheDocument();
    rerender(<ExportMenu objects={objects} includeCapture />);
    expect(screen.getByRole("menuitem", { name: /Viewport PNG/ })).toBeInTheDocument();
  });

  it("captures the viewport as a PNG", async () => {
    captureViewport.mockResolvedValue("studio-view.png");
    const onNotice = vi.fn();
    render(<ExportMenu objects={objects} includeCapture onNotice={onNotice} />);
    fireEvent.click(screen.getByRole("button", { name: "Export" }));
    await act(async () => {
      fireEvent.click(screen.getByRole("menuitem", { name: /Viewport PNG/ }));
    });
    expect(captureViewport).toHaveBeenCalledWith("studio");
    expect(onNotice).toHaveBeenCalledWith("Saved studio-view.png");
  });

  it("reports a capture failure", async () => {
    captureViewport.mockRejectedValue(new Error("no viewport to capture"));
    const onNotice = vi.fn();
    render(<ExportMenu objects={[]} includeCapture onNotice={onNotice} />);
    fireEvent.click(screen.getByRole("button", { name: "Export" }));
    await act(async () => {
      fireEvent.click(screen.getByRole("menuitem", { name: /Viewport PNG/ }));
    });
    expect(onNotice).toHaveBeenCalledWith("Export failed — no viewport to capture");
  });

  it("closes on Escape", () => {
    render(<ExportMenu objects={objects} />);
    const trigger = screen.getByRole("button", { name: "Export" });
    fireEvent.click(trigger);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("closes when the user clicks outside", () => {
    render(<ExportMenu objects={objects} />);
    const trigger = screen.getByRole("button", { name: "Export" });
    fireEvent.click(trigger);
    fireEvent.mouseDown(document.body);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("stays open when the user clicks inside the menu", () => {
    render(<ExportMenu objects={objects} />);
    const trigger = screen.getByRole("button", { name: "Export" });
    fireEvent.click(trigger);
    fireEvent.mouseDown(screen.getByRole("menu"));
    expect(trigger).toHaveAttribute("aria-expanded", "true");
  });

  it("uses the requested label and opening direction", () => {
    render(<ExportMenu objects={objects} label="Export selection" placement="up" className="extra" />);
    const trigger = screen.getByRole("button", { name: "Export selection" });
    fireEvent.click(trigger);
    const root = trigger.closest(".studio-export");
    expect(root).toHaveClass("extra");
    expect(root.querySelector(".studio-export-popover")).toHaveClass("is-up");
  });
});
