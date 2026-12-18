import { afterEach, describe, expect, it, vi } from "vitest";
import { hasAiBackend, requestScenePlan } from "../ai/gemini";

const jsonResponse = (body, { ok = true, status = 200, type = "application/json" } = {}) => ({
  ok,
  status,
  headers: { get: (name) => (name.toLowerCase() === "content-type" ? type : null) },
  json: async () => body,
  text: async () => (typeof body === "string" ? body : JSON.stringify(body)),
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("gemini: hasAiBackend", () => {
  it("is false in a plain dev server without a dev key", () => {
    expect(hasAiBackend()).toBe(false);
  });
});

describe("gemini: requestScenePlan through the proxy", () => {
  it("posts the messages to the proxy and returns the plan", async () => {
    const plan = { name: "Tower", nodes: [{ id: "a", mesh: "cube" }] };
    const fetchMock = vi.fn(async () => jsonResponse({ plan, summary: "Tower — 1 mesh" }));
    vi.stubGlobal("fetch", fetchMock);
    const messages = [{ role: "user", text: "make a tower" }];
    const result = await requestScenePlan(messages);
    expect(result).toEqual({ plan, summary: "Tower — 1 mesh" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/ai/plan");
    expect(options.method).toBe("POST");
    expect(options.headers).toEqual({ "content-type": "application/json" });
    expect(JSON.parse(options.body)).toEqual({ messages });
  });

  it("reports the error message from a JSON error response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => jsonResponse({ error: "The API key is not valid." }, { ok: false, status: 401 }))
    );
    await expect(requestScenePlan([{ role: "user", text: "hi" }])).rejects.toThrow(
      "The API key is not valid."
    );
  });

  it("explains when the dev server has no AI endpoint", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => jsonResponse("<html>index</html>", { ok: false, status: 404, type: "text/html" }))
    );
    await expect(requestScenePlan([{ role: "user", text: "hi" }])).rejects.toThrow(
      "The AI endpoint is not available in this dev server"
    );
  });

  it("rejects when the proxy returns no plan", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({ summary: "nothing" })));
    await expect(requestScenePlan([{ role: "user", text: "hi" }])).rejects.toThrow(
      "The AI endpoint returned no plan."
    );
  });

  it("uses a short plain-text error body as the message", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => jsonResponse("Server exploded", { ok: false, status: 500 }))
    );
    await expect(requestScenePlan([{ role: "user", text: "hi" }])).rejects.toThrow("Server exploded");
  });

  it("uses a generic message for a long non-JSON error body", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => jsonResponse("x".repeat(500), { ok: false, status: 502 }))
    );
    await expect(requestScenePlan([{ role: "user", text: "hi" }])).rejects.toThrow(
      "The AI endpoint failed (502)."
    );
  });

  it("rejects when the network request fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("Failed to fetch");
      })
    );
    await expect(requestScenePlan([{ role: "user", text: "hi" }])).rejects.toThrow("Failed to fetch");
  });
});
