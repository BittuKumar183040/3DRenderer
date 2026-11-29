/**
 * Gemini client for the studio chat.
 *
 * The browser never holds the production key: requests go to /api/ai/plan,
 * which keeps GEMINI_API_KEY server-side and returns an already-validated
 * plan. `npm run dev` (plain Vite) has no functions, so a development-only
 * path can call Gemini directly when VITE_GEMINI_API_KEY is set in .env.local;
 * that path is stripped from production builds and must never be used for a
 * deployed site.
 */

const PROXY_PATH = "/api/ai/plan";
const MODEL = "gemini-2.5-flash";
const DIRECT_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

const DEV = Boolean(import.meta.env.DEV);
const DEV_KEY = DEV ? import.meta.env.VITE_GEMINI_API_KEY : undefined;

/** True when a prompt can be sent at all (a proxy route or a dev key). */
export const hasAiBackend = () => Boolean(DEV_KEY) || !DEV;

async function readError(response) {
  const raw = await response.text().catch(() => "");
  try {
    const parsed = JSON.parse(raw);
    if (parsed?.error) return parsed.error;
  } catch {
    // Not JSON — likely the SPA fallback HTML from a dev server.
  }
  return raw && raw.length < 200 ? raw : `The AI endpoint failed (${response.status}).`;
}

async function callProxy(messages) {
  const response = await fetch(PROXY_PATH, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ messages }),
  });
  if (!response.ok) {
    // A Vite dev server answers /api/* with index.html, which is not JSON.
    const type = response.headers.get("content-type") || "";
    if (!type.includes("application/json")) {
      throw new Error(
        "The AI endpoint is not available in this dev server. Run `vercel dev`, or set VITE_GEMINI_API_KEY in .env.local for local testing."
      );
    }
    throw new Error(await readError(response));
  }
  const data = await response.json();
  if (!data?.plan) throw new Error("The AI endpoint returned no plan.");
  return data;
}

async function callDirect(messages) {
  const { SCENE_SPEC_SCHEMA, SCENE_SYSTEM_PROMPT, planFromSpec, planToSummary } =
    await import("./sceneSpec.js");
  const contents = messages
    .filter((message) => message?.text?.trim())
    .slice(-10)
    .map((message) => ({
      role: message.role === "assistant" ? "model" : "user",
      parts: [{ text: message.text }],
    }));
  while (contents.length && contents[0].role !== "user") contents.shift();

  const response = await fetch(DIRECT_ENDPOINT, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": DEV_KEY },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SCENE_SYSTEM_PROMPT }] },
      contents,
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: SCENE_SPEC_SCHEMA,
        temperature: 0.4,
        maxOutputTokens: 4096,
      },
    }),
  });
  if (!response.ok) {
    throw new Error(await readError(response));
  }
  const data = await response.json();
  const text = (data?.candidates?.[0]?.content?.parts || [])
    .map((part) => part?.text || "")
    .join("");
  const plan = planFromSpec(text);
  return { plan, summary: planToSummary(plan) };
}

/**
 * Conversation turns → { plan, summary }.
 * @param {{ role: "user" | "assistant", text: string }[]} messages
 */
export async function requestScenePlan(messages) {
  if (DEV && DEV_KEY) return callDirect(messages);
  return callProxy(messages);
}
