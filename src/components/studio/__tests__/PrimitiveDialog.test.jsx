import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import PrimitiveDialog from "../PrimitiveDialog";
import { PRIMITIVE_FIELDS, defaultPrimitiveParams } from "../primitives";

const cube = { key: "cube", label: "Cube" };

describe("PrimitiveDialog", () => {
  it("shows the shape name, fields and default values", () => {
    render(<PrimitiveDialog item={cube} onCancel={() => {}} onCreate={() => {}} />);
    expect(screen.getByRole("dialog", { name: "Add Cube" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Cube" })).toBeInTheDocument();
    const defaults = defaultPrimitiveParams("cube");
    PRIMITIVE_FIELDS.cube.forEach((field) => {
      expect(screen.getByLabelText(field.label)).toHaveValue(defaults[field.key]);
    });
    expect(screen.getByRole("button", { name: "Add Cube" })).toBeInTheDocument();
  });

  it("creates the shape with the edited, normalized values", () => {
    const onCreate = vi.fn();
    render(<PrimitiveDialog item={cube} onCancel={() => {}} onCreate={onCreate} />);
    fireEvent.change(screen.getByLabelText("Width"), { target: { value: "20" } });
    fireEvent.change(screen.getByLabelText("Height"), { target: { value: "5" } });
    fireEvent.change(screen.getByLabelText("Length"), { target: { value: "3" } });
    fireEvent.submit(screen.getByRole("dialog"));
    expect(onCreate).toHaveBeenCalledTimes(1);
    expect(onCreate).toHaveBeenCalledWith({ width: 20, height: 5, depth: 3 });
  });

  it("clamps out-of-range values before creating", () => {
    const onCreate = vi.fn();
    render(<PrimitiveDialog item={cube} onCancel={() => {}} onCreate={onCreate} />);
    fireEvent.change(screen.getByLabelText("Width"), { target: { value: "-10" } });
    fireEvent.submit(screen.getByRole("dialog"));
    expect(onCreate).toHaveBeenCalledWith(expect.objectContaining({ width: 0.05 }));
  });

  it("renders the fields of other shapes", () => {
    const plane = { key: "plane", label: "Plane" };
    render(<PrimitiveDialog item={plane} onCancel={() => {}} onCreate={() => {}} />);
    expect(screen.getByRole("dialog", { name: "Add Plane" })).toBeInTheDocument();
    expect(screen.getByLabelText("Columns")).toBeInTheDocument();
    expect(screen.getByLabelText("Rows")).toBeInTheDocument();
    expect(screen.queryByLabelText("Depth")).not.toBeInTheDocument();
  });

  it("cancels with the Cancel button", () => {
    const onCancel = vi.fn();
    render(<PrimitiveDialog item={cube} onCancel={onCancel} onCreate={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("cancels with the close button", () => {
    const onCancel = vi.fn();
    render(<PrimitiveDialog item={cube} onCancel={onCancel} onCreate={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Close add mesh dialog" }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("cancels with Escape", () => {
    const onCancel = vi.fn();
    render(<PrimitiveDialog item={cube} onCancel={onCancel} onCreate={() => {}} />);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onCancel).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(document, { key: "Enter" });
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("cancels when the veil is clicked but not when the dialog is clicked", () => {
    const onCancel = vi.fn();
    const { container } = render(
      <PrimitiveDialog item={cube} onCancel={onCancel} onCreate={() => {}} />
    );
    fireEvent.mouseDown(screen.getByRole("dialog"));
    expect(onCancel).not.toHaveBeenCalled();
    fireEvent.mouseDown(container.querySelector(".studio-dialog-veil"));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("does not create when Cancel or Close is used", () => {
    const onCreate = vi.fn();
    render(<PrimitiveDialog item={cube} onCancel={() => {}} onCreate={onCreate} />);
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    fireEvent.click(screen.getByRole("button", { name: "Close add mesh dialog" }));
    expect(onCreate).not.toHaveBeenCalled();
  });
});
