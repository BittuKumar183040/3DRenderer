import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import TransformBar from "../TransformBar";

describe("TransformBar", () => {
  it("shows the four transform tools", () => {
    render(<TransformBar mode="select" onChange={() => {}} />);
    expect(screen.getByRole("group", { name: "Transform tools" })).toBeInTheDocument();
    ["Select tool", "Move tool", "Rotate tool", "Scale tool"].forEach((name) => {
      expect(screen.getByRole("button", { name })).toBeInTheDocument();
    });
  });

  it("marks the active tool as pressed", () => {
    render(<TransformBar mode="translate" onChange={() => {}} />);
    expect(screen.getByRole("button", { name: "Move tool" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    expect(screen.getByRole("button", { name: "Select tool" })).toHaveAttribute(
      "aria-pressed",
      "false"
    );
    expect(screen.getByRole("button", { name: "Rotate tool" })).toHaveAttribute(
      "aria-pressed",
      "false"
    );
    expect(screen.getByRole("button", { name: "Scale tool" })).toHaveAttribute(
      "aria-pressed",
      "false"
    );
  });

  it("reports the tool key when a button is clicked", () => {
    const onChange = vi.fn();
    render(<TransformBar mode="select" onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Rotate tool" }));
    expect(onChange).toHaveBeenLastCalledWith("rotate");
    fireEvent.click(screen.getByRole("button", { name: "Scale tool" }));
    expect(onChange).toHaveBeenLastCalledWith("scale");
    fireEvent.click(screen.getByRole("button", { name: "Move tool" }));
    expect(onChange).toHaveBeenLastCalledWith("translate");
    fireEvent.click(screen.getByRole("button", { name: "Select tool" }));
    expect(onChange).toHaveBeenLastCalledWith("select");
    expect(onChange).toHaveBeenCalledTimes(4);
  });

  it("shows the keyboard shortcut in the tooltip", () => {
    render(<TransformBar mode="select" onChange={() => {}} />);
    expect(screen.getByRole("button", { name: "Move tool" })).toHaveAttribute("title", "Move (G)");
    expect(screen.getByRole("button", { name: "Rotate tool" })).toHaveAttribute("title", "Rotate (R)");
    expect(screen.getByRole("button", { name: "Scale tool" })).toHaveAttribute("title", "Scale (S)");
    expect(screen.getByRole("button", { name: "Select tool" })).toHaveAttribute("title", "Select (Q)");
  });
});
