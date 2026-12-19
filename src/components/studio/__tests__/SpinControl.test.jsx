import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import SpinControl from "../SpinControl";

describe("SpinControl", () => {
  it("shows a play button when the rotors are paused", () => {
    render(<SpinControl playing={false} onToggle={vi.fn()} />);
    expect(screen.getByRole("group", { name: "Rotor spin" })).toBeInTheDocument();
    const button = screen.getByRole("button", { name: "Play rotors" });
    expect(button).toHaveAttribute("aria-pressed", "false");
    expect(button).toHaveAttribute("title", "Spin the main and tail rotors");
    expect(button).not.toHaveClass("is-playing");
  });

  it("calls onToggle when the play button is pressed", () => {
    const onToggle = vi.fn();
    render(<SpinControl playing={false} onToggle={onToggle} />);
    fireEvent.click(screen.getByRole("button", { name: "Play rotors" }));
    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it("shows a pause button while the rotors are playing", () => {
    render(<SpinControl playing onToggle={vi.fn()} />);
    const button = screen.getByRole("button", { name: "Pause rotors" });
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(button).toHaveAttribute("title", "Pause the main and tail rotors");
    expect(button).toHaveClass("is-playing");
  });

  it("calls onToggle when the pause button is pressed", () => {
    const onToggle = vi.fn();
    render(<SpinControl playing onToggle={onToggle} />);
    fireEvent.click(screen.getByRole("button", { name: "Pause rotors" }));
    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it("defaults to the paused state", () => {
    render(<SpinControl onToggle={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Play rotors" })).toHaveAttribute(
      "aria-pressed",
      "false"
    );
  });

  it("uses motion labels when the scene has a user move loop", () => {
    const { rerender } = render(<SpinControl playing={false} onToggle={vi.fn()} hasMove />);
    expect(screen.getByRole("group", { name: "Motion playback" })).toBeInTheDocument();
    const play = screen.getByRole("button", { name: "Play motion" });
    expect(play).toHaveAttribute("title", "Play the scene motion");
    expect(play).toHaveAttribute("aria-pressed", "false");

    rerender(<SpinControl playing onToggle={vi.fn()} hasMove />);
    const pause = screen.getByRole("button", { name: "Pause motion" });
    expect(pause).toHaveAttribute("title", "Pause the scene motion");
    expect(pause).toHaveAttribute("aria-pressed", "true");
  });
});
