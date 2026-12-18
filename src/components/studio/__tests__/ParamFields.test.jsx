import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import ParamFields from "../ParamFields";

const fields = [
  { key: "width", label: "Width", min: 0.05, step: 0.05, value: 1.4 },
  { key: "height", label: "Height", min: 0.05, step: 0.05, value: 1.4 },
];

describe("ParamFields", () => {
  it("renders one labelled number input per field", () => {
    render(<ParamFields fields={fields} values={{ width: 2, height: 3 }} onChange={() => {}} />);
    expect(screen.getByLabelText("Width")).toHaveValue(2);
    expect(screen.getByLabelText("Height")).toHaveValue(3);
    expect(screen.getAllByRole("spinbutton")).toHaveLength(2);
  });

  it("passes the field constraints to the inputs", () => {
    render(<ParamFields fields={fields} values={{ width: 2, height: 3 }} onChange={() => {}} />);
    const input = screen.getByLabelText("Width");
    expect(input).toHaveAttribute("min", "0.05");
    expect(input).toHaveAttribute("step", "0.05");
  });

  it("reports the field key and raw string value on change", () => {
    const onChange = vi.fn();
    render(<ParamFields fields={fields} values={{ width: 2, height: 3 }} onChange={onChange} />);
    fireEvent.change(screen.getByLabelText("Height"), { target: { value: "5.5" } });
    expect(onChange).toHaveBeenCalledWith("height", "5.5");
  });

  it("shows an empty input for a missing value", () => {
    render(<ParamFields fields={fields} values={{ width: 2 }} onChange={() => {}} />);
    expect(screen.getByLabelText("Height")).toHaveValue(null);
  });

  it("sets the column count as a CSS variable", () => {
    const { container } = render(
      <ParamFields fields={fields} values={{ width: 2, height: 3 }} onChange={() => {}} columns={3} />
    );
    const grid = container.querySelector(".studio-param-grid");
    expect(grid.style.getPropertyValue("--param-columns")).toBe("3");
  });

  it("defaults to two columns", () => {
    const { container } = render(
      <ParamFields fields={fields} values={{ width: 2, height: 3 }} onChange={() => {}} />
    );
    expect(container.querySelector(".studio-param-grid").style.getPropertyValue("--param-columns")).toBe("2");
  });
});
