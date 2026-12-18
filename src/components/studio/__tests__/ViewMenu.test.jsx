import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import ViewMenu from "../../renderer/Studio/shell/ViewMenu";

function setup(overrides = {}) {
  const props = {
    view: { grid: true, helpers: true, isolate: false, vibration: false },
    onChange: vi.fn(),
    onCameraView: vi.fn(),
    canIsolate: true,
    ...overrides,
  };
  render(<ViewMenu {...props} />);
  return props;
}

describe("ViewMenu", () => {
  it("starts closed and opens from the View trigger", () => {
    setup();
    const trigger = screen.getByRole("button", { name: "View" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(trigger).toHaveClass("is-open");
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });

  it("offers the four camera presets", () => {
    setup();
    fireEvent.click(screen.getByRole("button", { name: "View" }));
    ["ISO", "Front", "Top", "Right"].forEach((label) => {
      expect(screen.getByRole("menuitem", { name: label })).toBeInTheDocument();
    });
  });

  it("runs the camera preset and closes the menu", () => {
    const props = setup();
    fireEvent.click(screen.getByRole("button", { name: "View" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "ISO" }));
    expect(props.onCameraView).toHaveBeenCalledWith("iso");
    expect(screen.getByRole("button", { name: "View" })).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(screen.getByRole("button", { name: "View" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Front" }));
    expect(props.onCameraView).toHaveBeenLastCalledWith("front");
    fireEvent.click(screen.getByRole("button", { name: "View" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Top" }));
    expect(props.onCameraView).toHaveBeenLastCalledWith("top");
    fireEvent.click(screen.getByRole("button", { name: "View" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Right" }));
    expect(props.onCameraView).toHaveBeenLastCalledWith("right");
  });

  it("shows the grid switch state and toggles it", () => {
    const props = setup();
    fireEvent.click(screen.getByRole("button", { name: "View" }));
    const grid = screen.getByRole("menuitemcheckbox", { name: "Show grid" });
    expect(grid).toHaveAttribute("aria-checked", "true");
    fireEvent.click(grid);
    expect(props.onChange).toHaveBeenCalledWith("grid");
  });

  it("shows the grid switch as off when the grid is hidden", () => {
    setup({ view: { grid: false, helpers: false, isolate: false } });
    fireEvent.click(screen.getByRole("button", { name: "View" }));
    expect(screen.getByRole("menuitemcheckbox", { name: "Show grid" })).toHaveAttribute(
      "aria-checked",
      "false"
    );
  });

  it("shows helper and vibration switches only when the view defines them", () => {
    setup({ view: { grid: true, isolate: false } });
    fireEvent.click(screen.getByRole("button", { name: "View" }));
    expect(screen.queryByRole("menuitemcheckbox", { name: /helpers/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("menuitemcheckbox", { name: "Vibration" })).not.toBeInTheDocument();
  });

  it("toggles helpers and vibration", () => {
    const props = setup();
    fireEvent.click(screen.getByRole("button", { name: "View" }));
    fireEvent.click(screen.getByRole("menuitemcheckbox", { name: /Light & camera helpers/i }));
    expect(props.onChange).toHaveBeenCalledWith("helpers");
    const vibration = screen.getByRole("menuitemcheckbox", { name: "Vibration" });
    expect(vibration).toHaveAttribute("aria-checked", "false");
    fireEvent.click(vibration);
    expect(props.onChange).toHaveBeenCalledWith("vibration");
  });

  it("disables isolate selection when there is no selection", () => {
    const props = setup({ canIsolate: false });
    fireEvent.click(screen.getByRole("button", { name: "View" }));
    const isolate = screen.getByRole("menuitemcheckbox", { name: "Isolate selection" });
    expect(isolate).toBeDisabled();
    expect(isolate).toHaveAttribute("aria-checked", "false");
    fireEvent.click(isolate);
    expect(props.onChange).not.toHaveBeenCalled();
  });

  it("enables isolate selection when there is a selection", () => {
    const props = setup({ canIsolate: true, view: { grid: true, helpers: true, isolate: true } });
    fireEvent.click(screen.getByRole("button", { name: "View" }));
    const isolate = screen.getByRole("menuitemcheckbox", { name: "Isolate selection" });
    expect(isolate).toBeEnabled();
    expect(isolate).toHaveAttribute("aria-checked", "true");
    fireEvent.click(isolate);
    expect(props.onChange).toHaveBeenCalledWith("isolate");
  });

  it("closes on Escape", () => {
    setup();
    const trigger = screen.getByRole("button", { name: "View" });
    fireEvent.click(trigger);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("closes when the user clicks outside", () => {
    setup();
    const trigger = screen.getByRole("button", { name: "View" });
    fireEvent.click(trigger);
    fireEvent.mouseDown(document.body);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("stays open when the user clicks inside the menu", () => {
    setup();
    const trigger = screen.getByRole("button", { name: "View" });
    fireEvent.click(trigger);
    fireEvent.mouseDown(screen.getByRole("menu"));
    expect(trigger).toHaveAttribute("aria-expanded", "true");
  });
});
