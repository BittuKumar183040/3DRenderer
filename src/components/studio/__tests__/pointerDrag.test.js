import { beforeEach, describe, expect, it } from "vitest";
import { consumePointerDrag } from "../pointerDrag";

const fire = (type, x = 0, y = 0) => {
  document.dispatchEvent(new MouseEvent(type, { clientX: x, clientY: y, bubbles: true }));
};

describe("pointerDrag", () => {
  beforeEach(() => {
    fire("pointerup");
    consumePointerDrag();
  });

  it("reports false when the pointer did not move", () => {
    fire("pointerdown", 10, 10);
    fire("pointerup", 10, 10);
    expect(consumePointerDrag()).toBe(false);
  });

  it("reports false for a small movement under the threshold", () => {
    fire("pointerdown", 10, 10);
    fire("pointermove", 13, 13);
    fire("pointerup", 13, 13);
    expect(consumePointerDrag()).toBe(false);
  });

  it("reports true when the pointer moved more than 5 pixels", () => {
    fire("pointerdown", 10, 10);
    fire("pointermove", 20, 10);
    fire("pointerup", 20, 10);
    expect(consumePointerDrag()).toBe(true);
  });

  it("resets the flag after it is read", () => {
    fire("pointerdown", 10, 10);
    fire("pointermove", 30, 30);
    expect(consumePointerDrag()).toBe(true);
    expect(consumePointerDrag()).toBe(false);
  });

  it("ignores movement when no button is down", () => {
    fire("pointermove", 100, 100);
    expect(consumePointerDrag()).toBe(false);
  });

  it("stops tracking after pointerup", () => {
    fire("pointerdown", 10, 10);
    fire("pointerup", 10, 10);
    fire("pointermove", 100, 100);
    expect(consumePointerDrag()).toBe(false);
  });

  it("stops tracking after pointercancel", () => {
    fire("pointerdown", 10, 10);
    fire("pointercancel", 10, 10);
    fire("pointermove", 100, 100);
    expect(consumePointerDrag()).toBe(false);
  });

  it("starts a fresh gesture on the next pointerdown", () => {
    fire("pointerdown", 10, 10);
    fire("pointermove", 50, 50);
    fire("pointerup", 50, 50);
    expect(consumePointerDrag()).toBe(true);
    fire("pointerdown", 0, 0);
    fire("pointermove", 1, 1);
    expect(consumePointerDrag()).toBe(false);
  });
});
