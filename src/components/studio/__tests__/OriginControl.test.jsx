import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import OriginControl from "../OriginControl";

describe("OriginControl", () => {
  it("uses the inspector select style and reports the chosen position", () => {
    const onChange = vi.fn();
    const { container } = render(<OriginControl onChange={onChange} />);
    const select = screen.getByLabelText("Set origin");
    expect(container.querySelector("label")).toHaveClass("inspector-select");
    expect(screen.getByText("Origin")).toBeInTheDocument();

    fireEvent.change(select, { target: { value: "Top" } });
    fireEvent.change(select, { target: { value: "3D cursor" } });
    expect(onChange).toHaveBeenNthCalledWith(1, "Top");
    expect(onChange).toHaveBeenNthCalledWith(2, "3D cursor");
  });
});
