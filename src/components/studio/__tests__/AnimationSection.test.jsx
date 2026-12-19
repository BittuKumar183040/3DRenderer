import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import * as THREE from "three";
import SelectionPanel from "../SelectionPanel";
import { createPrimitive } from "../primitives";

function makeCube(position = [0, 0, 0]) {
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

function makePlayground() {
  const group = new THREE.Group();
  group.name = "Playground";
  const roundabout = new THREE.Group();
  roundabout.name = "Roundabout";
  roundabout.userData.studioSpin = { axis: "y", speed: 0.9 };
  const swing = new THREE.Group();
  swing.name = "Swing 1";
  swing.userData.studioSwing = { axis: "x", angle: 0.42, period: 2.8, phase: 0 };
  const seat = createPrimitive("cube", { width: 0.4, height: 0.1, depth: 0.4 });
  seat.name = "Swing seat";
  swing.add(seat);
  group.add(roundabout, swing);
  return { group, roundabout, swing, seat };
}

describe("SelectionPanel animation list", () => {
  it("shows template spin and swing animations on the selected group and edits them", () => {
    const { group, roundabout, swing } = makePlayground();
    const { props } = renderPanel(group);

    expect(screen.getByText("Spin")).toBeInTheDocument();
    expect(screen.getByText("Roundabout")).toBeInTheDocument();
    expect(screen.getByText("Swing")).toBeInTheDocument();
    expect(screen.getByText("Swing 1")).toBeInTheDocument();
    expect(screen.getByLabelText("Spin speed for Roundabout")).toHaveValue("0.9");
    expect(screen.getByLabelText("Swing angle for Swing 1")).toHaveValue("24");
    expect(screen.getByLabelText("Swing period for Swing 1")).toHaveValue("2.8");

    fireEvent.change(screen.getByLabelText("Spin speed for Roundabout"), {
      target: { value: "2.5" },
    });
    fireEvent.change(screen.getByLabelText("Spin axis for Roundabout"), {
      target: { value: "x" },
    });
    expect(roundabout.userData.studioSpin).toEqual({ axis: "x", speed: 2.5 });

    fireEvent.change(screen.getByLabelText("Swing angle for Swing 1"), {
      target: { value: "45" },
    });
    expect(swing.userData.studioSwing.angle).toBeCloseTo(Math.PI / 4, 6);
    fireEvent.change(screen.getByLabelText("Swing period for Swing 1"), {
      target: { value: "4" },
    });
    expect(swing.userData.studioSwing.period).toBe(4);
    fireEvent.change(screen.getByLabelText("Swing phase for Swing 1"), {
      target: { value: "90" },
    });
    expect(swing.userData.studioSwing.phase).toBeCloseTo(Math.PI / 2, 6);
    // Paused playback previews the new pose at its start phase.
    expect(swing.rotation.x).toBeCloseTo(Math.PI / 4, 6);

    expect(props.onMotionChange).toHaveBeenCalled();
    expect(props.onNotice).not.toHaveBeenCalled();
  });

  it("removes a template animation and resets the pivot pose", () => {
    const { group, swing } = makePlayground();
    const { props } = renderPanel(group);

    fireEvent.click(screen.getByLabelText("Remove swing animation on Swing 1"));
    expect(swing.userData.studioSwing).toBeUndefined();
    expect(swing.rotation.x).toBe(0);
    expect(screen.queryByLabelText("Swing angle for Swing 1")).not.toBeInTheDocument();
    expect(props.onMotionChange).toHaveBeenCalled();
    expect(props.onNotice).toHaveBeenLastCalledWith("Removed the swing animation");
  });

  it("shows the parent pivot animation when a child mesh is selected", () => {
    const { seat } = makePlayground();
    renderPanel(seat);
    expect(screen.getByLabelText("Swing axis for Swing 1")).toHaveValue("x");
    expect(screen.getByLabelText("Swing angle for Swing 1")).toBeInTheDocument();
  });

  it("adds, edits and removes spin, swing and pulse on a selected mesh", () => {
    const cube = makeCube();
    const { props } = renderPanel(cube);
    expect(screen.getByRole("button", { name: /Add spin/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Add swing/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Add pulse/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Add spin/i }));
    expect(cube.userData.studioSpin).toEqual({ axis: "y", speed: 1 });
    expect(screen.queryByRole("button", { name: /Add spin/i })).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Spin speed for Cube"), {
      target: { value: "3" },
    });
    fireEvent.change(screen.getByLabelText("Spin axis for Cube"), {
      target: { value: "z" },
    });
    expect(cube.userData.studioSpin).toEqual({ axis: "z", speed: 3 });

    fireEvent.click(screen.getByRole("button", { name: /Add swing/i }));
    expect(cube.userData.studioSwing).toEqual({
      axis: "x",
      angle: 0.5,
      period: 2.4,
      phase: 0,
    });
    fireEvent.change(screen.getByLabelText("Swing phase for Cube"), {
      target: { value: "90" },
    });
    expect(cube.rotation.x).toBeCloseTo(0.5, 6);

    fireEvent.click(screen.getByRole("button", { name: /Add pulse/i }));
    expect(cube.userData.studioPulse).toEqual({
      amount: 0.15,
      period: 1.6,
      phase: 0,
      base: [1, 1, 1],
    });
    fireEvent.change(screen.getByLabelText("Pulse amount for Cube"), {
      target: { value: "0.3" },
    });
    fireEvent.change(screen.getByLabelText("Pulse phase for Cube"), {
      target: { value: "90" },
    });
    expect(cube.scale.x).toBeCloseTo(1.3, 6);

    fireEvent.click(screen.getByLabelText("Remove pulse animation on Cube"));
    expect(cube.userData.studioPulse).toBeUndefined();
    expect(cube.scale.toArray()).toEqual([1, 1, 1]);
    fireEvent.click(screen.getByLabelText("Remove swing animation on Cube"));
    expect(cube.userData.studioSwing).toBeUndefined();
    expect(cube.rotation.x).toBe(0);
    fireEvent.click(screen.getByLabelText("Remove spin animation on Cube"));
    expect(cube.userData.studioSpin).toBeUndefined();
    expect(cube.rotation.z).toBe(0);

    expect(props.onNotice).toHaveBeenLastCalledWith("Removed the spin animation");
    expect(props.onMotionChange).toHaveBeenCalled();
  });

  it("keeps the selected object's own rotation and scale as bases", () => {
    const cube = makeCube();
    cube.rotation.x = 0.2;
    cube.scale.set(2, 2, 2);
    renderPanel(cube);

    fireEvent.click(screen.getByRole("button", { name: /Add swing/i }));
    expect(cube.userData.studioSwing.base).toBeCloseTo(0.2, 6);
    expect(cube.rotation.x).toBeCloseTo(0.2, 6);
    fireEvent.change(screen.getByLabelText("Swing phase for Cube"), {
      target: { value: "90" },
    });
    expect(cube.rotation.x).toBeCloseTo(0.7, 6);
    fireEvent.click(screen.getByLabelText("Remove swing animation on Cube"));
    expect(cube.rotation.x).toBeCloseTo(0.2, 6);

    fireEvent.click(screen.getByRole("button", { name: /Add pulse/i }));
    expect(cube.userData.studioPulse.base).toEqual([2, 2, 2]);
    fireEvent.change(screen.getByLabelText("Pulse phase for Cube"), {
      target: { value: "90" },
    });
    expect(cube.scale.x).toBeCloseTo(2 * 1.15, 6);
    fireEvent.click(screen.getByLabelText("Remove pulse animation on Cube"));
    expect(cube.scale.toArray()).toEqual([2, 2, 2]);
  });
});
