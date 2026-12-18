import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import CursorMenu from "../CursorMenu";

function setup(overrides = {}) {
  const handlers = {
    onReset: vi.fn(),
    onToSelection: vi.fn(),
    onToView: vi.fn(),
    onToggleVisible: vi.fn(),
  };
  const props = {
    cursor: [1, 2.5, -3],
    visible: true,
    canSnap: true,
    ...handlers,
    ...overrides,
  };
  render(<CursorMenu {...props} />);
  return handlers;
}

describe("CursorMenu", () => {
  it("starts closed and opens from the trigger", () => {
    setup();
    const trigger = screen.getByRole("button", { name: "3D cursor options" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(trigger).toHaveClass("is-open");
  });

  it("shows the cursor position with two decimals", () => {
    setup();
    const { container } = render(
      <CursorMenu
        cursor={[1, 2.5, -3]}
        visible
        canSnap
        onReset={() => {}}
        onToSelection={() => {}}
        onToView={() => {}}
        onToggleVisible={() => {}}
      />
    );
    const readout = container.querySelectorAll(".studio-cursor-readout")[0];
    expect(readout.textContent).toContain("X1.00");
    expect(readout.textContent).toContain("Y2.50");
    expect(readout.textContent).toContain("Z-3.00");
  });

  it("runs the reset action and closes the menu", () => {
    const handlers = setup();
    fireEvent.click(screen.getByRole("button", { name: "3D cursor options" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Reset to world origin" }));
    expect(handlers.onReset).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "3D cursor options" })).toHaveAttribute(
      "aria-expanded",
      "false"
    );
  });

  it("runs the snap to selection action when snapping is allowed", () => {
    const handlers = setup();
    fireEvent.click(screen.getByRole("button", { name: "3D cursor options" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Move to selection" }));
    expect(handlers.onToSelection).toHaveBeenCalledTimes(1);
  });

  it("disables Move to selection when there is no selection", () => {
    const handlers = setup({ canSnap: false });
    fireEvent.click(screen.getByRole("button", { name: "3D cursor options" }));
    const button = screen.getByRole("menuitem", { name: "Move to selection" });
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(handlers.onToSelection).not.toHaveBeenCalled();
  });

  it("runs the snap to view centre action", () => {
    const handlers = setup();
    fireEvent.click(screen.getByRole("button", { name: "3D cursor options" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Move to view center" }));
    expect(handlers.onToView).toHaveBeenCalledTimes(1);
  });

  it("shows and toggles the cursor visibility", () => {
    const handlers = setup();
    fireEvent.click(screen.getByRole("button", { name: "3D cursor options" }));
    const toggle = screen.getByRole("menuitemcheckbox", { name: "Show 3D cursor" });
    expect(toggle).toHaveAttribute("aria-checked", "true");
    fireEvent.click(toggle);
    expect(handlers.onToggleVisible).toHaveBeenCalledTimes(1);
    expect(toggle).toHaveAttribute("aria-checked", "true");
  });

  it("shows the cursor as hidden when visible is false", () => {
    setup({ visible: false });
    fireEvent.click(screen.getByRole("button", { name: "3D cursor options" }));
    expect(screen.getByRole("menuitemcheckbox", { name: "Show 3D cursor" })).toHaveAttribute(
      "aria-checked",
      "false"
    );
  });

  it("closes on Escape", () => {
    setup();
    const trigger = screen.getByRole("button", { name: "3D cursor options" });
    fireEvent.click(trigger);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("closes when the user clicks outside", () => {
    setup();
    const trigger = screen.getByRole("button", { name: "3D cursor options" });
    fireEvent.click(trigger);
    fireEvent.mouseDown(document.body);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("stays open when the user clicks inside the menu", () => {
    setup();
    const trigger = screen.getByRole("button", { name: "3D cursor options" });
    fireEvent.click(trigger);
    fireEvent.mouseDown(screen.getByRole("menu"));
    expect(trigger).toHaveAttribute("aria-expanded", "true");
  });
});
