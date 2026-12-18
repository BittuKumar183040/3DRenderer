import { describe, expect, it } from "vitest";
import STUDIO_LIBRARY, { STUDIO_LIBRARY as NAMED } from "../library";

describe("library", () => {
  it("ships three ready-made GLB models", () => {
    expect(STUDIO_LIBRARY).toHaveLength(3);
    expect(STUDIO_LIBRARY.map((item) => item.key)).toEqual(["frame", "charger", "billmachine"]);
  });

  it("gives every model a name, format and url", () => {
    STUDIO_LIBRARY.forEach((item) => {
      expect(item.name).toBeTruthy();
      expect(item.format).toBe("GLB");
      expect(typeof item.url).toBe("string");
      expect(item.url.length).toBeGreaterThan(0);
    });
  });

  it("exports the same list as the default and named export", () => {
    expect(NAMED).toBe(STUDIO_LIBRARY);
  });
});
