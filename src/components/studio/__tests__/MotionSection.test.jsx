import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import SelectionPanel from "../SelectionPanel";
import { createPrimitive } from "../primitives";

function makeCube(position = [1, 0, 2]) {
  const cube = createPrimitive("cube");
  cube.name = "Cube";
  cube.position.set(...position);
  return cube;
}

function renderPanel(object, overrides = {}) {
  const props = {
    open: true,
    object,
    root: null,
    onClose: vi.fn(),
    onSetOrigin: vi.fn(),
    onNotice: vi.fn(),
    onToggleMotion: vi.fn(),
    onMotionChange: vi.fn(),
    playing: false,
    ...overrides,
  };
  return { ...render(<SelectionPanel {...props} />), props };
}

const clickAdd = () =>
  fireEvent.click(screen.getByRole("button", { name: /Add A → B → A motion/i }));

describe("SelectionPanel motion section", () => {
  it("offers an A → B → A motion for a selected cube", () => {
    const cube = makeCube();
    const { props } = renderPanel(cube);
    expect(screen.getByText("Motion")).toBeInTheDocument();
    expect(
      screen.getByText("Move this object from A to B and back to A in a loop.")
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Play loop" })).not.toBeInTheDocument();
    expect(cube.userData.studioMove).toBeUndefined();

    clickAdd();

    expect(cube.userData.studioMove).toEqual({
      from: [1, 0, 2],
      to: [3, 0, 2],
      duration: 2,
    });
    expect(props.onMotionChange).toHaveBeenCalledTimes(1);
    expect(props.onNotice).toHaveBeenCalledWith("Added an A → B → A motion");
    expect(screen.getByRole("button", { name: "Play loop" })).toHaveAttribute(
      "aria-pressed",
      "false"
    );
    expect(screen.getAllByRole("button", { name: "Use current position" })).toHaveLength(2);
  });

  it("edits the start and end positions and the loop time", () => {
    const cube = makeCube();
    const { props } = renderPanel(cube);
    clickAdd();

    const endX = screen.getByLabelText("End position x");
    fireEvent.change(endX, { target: { value: "6" } });
    expect(cube.userData.studioMove.to).toEqual([6, 0, 2]);
    expect(cube.position.toArray()).toEqual([1, 0, 2]);

    // A minus sign alone must not commit zero while typing a negative value.
    fireEvent.change(endX, { target: { value: "-" } });
    expect(cube.userData.studioMove.to).toEqual([6, 0, 2]);
    fireEvent.change(endX, { target: { value: "-2" } });
    expect(cube.userData.studioMove.to).toEqual([-2, 0, 2]);
    fireEvent.blur(endX);
    expect(endX).toHaveValue(-2);

    fireEvent.change(screen.getByLabelText("Start position y"), { target: { value: "1.5" } });
    expect(cube.userData.studioMove.from).toEqual([1, 1.5, 2]);

    fireEvent.change(screen.getByLabelText("Loop time"), { target: { value: "4.5" } });
    expect(cube.userData.studioMove.duration).toBe(4.5);
    expect(screen.getByText("4.5s")).toBeInTheDocument();
    expect(props.onMotionChange).toHaveBeenCalled();
  });

  it("captures the current position for A or B and returns to A", () => {
    const cube = makeCube([1, 0, 2]);
    renderPanel(cube);
    clickAdd();

    // Move the object (like the viewport gizmo) and record it as B.
    cube.position.set(5, 3, -1);
    fireEvent.click(screen.getAllByRole("button", { name: "Use current position" })[1]);
    expect(cube.userData.studioMove.to).toEqual([5, 3, -1]);
    expect(cube.position.toArray()).toEqual([1, 0, 2]);

    // Move it again and record a new A.
    cube.position.set(-2, 1, 0);
    fireEvent.click(screen.getAllByRole("button", { name: "Use current position" })[0]);
    expect(cube.userData.studioMove.from).toEqual([-2, 1, 0]);
    expect(cube.position.toArray()).toEqual([-2, 1, 0]);
  });

  it("shows the playback state and toggles the loop", () => {
    const cube = makeCube();
    const onToggleMotion = vi.fn();
    const { rerender } = renderPanel(cube, { onToggleMotion });
    clickAdd();

    fireEvent.click(screen.getByRole("button", { name: "Play loop" }));
    expect(onToggleMotion).toHaveBeenCalledTimes(1);

    rerender(
      <SelectionPanel
        open
        object={cube}
        root={null}
        onClose={vi.fn()}
        onSetOrigin={vi.fn()}
        onToggleMotion={onToggleMotion}
        playing
      />
    );
    const pause = screen.getByRole("button", { name: "Pause loop" });
    expect(pause).toHaveAttribute("aria-pressed", "true");
    expect(pause).toHaveClass("is-playing");
  });

  it("removes the motion and returns the object to A", () => {
    const cube = makeCube([1, 0, 2]);
    const { props } = renderPanel(cube);
    clickAdd();
    cube.position.set(9, 9, 9);

    fireEvent.click(screen.getByRole("button", { name: "Remove motion" }));
    expect(cube.userData.studioMove).toBeUndefined();
    expect(cube.position.toArray()).toEqual([1, 0, 2]);
    expect(screen.getByRole("button", { name: /Add A → B → A motion/i })).toBeInTheDocument();
    expect(props.onMotionChange).toHaveBeenCalledTimes(2);
    expect(props.onNotice).toHaveBeenLastCalledWith("Removed the motion");
  });
});
