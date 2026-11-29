/**
 * POST /api/ai/plan
 *
 * The only place the Gemini key lives. The browser sends conversation turns;
 * this function adds the system prompt and response schema itself, calls
 * Gemini, and returns a plan that has already passed the same validator the
 * client uses. A response therefore can never carry instructions or shapes the
 * studio would not have accepted on its own.
 *
 * Body: { messages: [{ role: "user" | "assistant", text: string }] }
 * 200:  { plan, summary }
 * 400/405/429/502/503: { error, code }
 */

import {
  SCENE_SPEC_SCHEMA,
  SCENE_SYSTEM_PROMPT,
  planFromSpec,
  planToSummary,
} from "../../src/components/studio/ai/sceneSpec.js";

const MODEL = "gemini-2.5-flash";
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

const MAX_TURNS = 10;
const MAX_CHARS = 8000;
const MAX_OUTPUT_TOKENS = 4096;
const TEMPERATURE = 0.4;

// Small in-memory guard per warm instance. The real ceiling is the Gemini
// quota in the Google console; this just stops a single page hammering it.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 30;
const hits = new Map();

function throttled(key) {
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 500) {
    // Keep the map from growing without bound in a long-lived instance.
    for (const [entry, times] of hits) {
      if (!times.some((time) => now - time < WINDOW_MS)) hits.delete(entry);
    }
  }
  return false;
}

function clientKey(req) {
  const forwarded = req.headers["x-forwarded-for"];
  const ip = Array.isArray(forwarded)
    ? forwarded[0]
    : String(forwarded || "").split(",")[0].trim();
  return ip || req.socket?.remoteAddress || "unknown";
}

function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string" && req.body.trim()) {
    try {
      return JSON.parse(req.body);
    } catch {
      throw new Error("Body is not valid JSON.");
    }
  }
  return {};
}

function toContents(messages) {
  const turns = (Array.isArray(messages) ? messages : [])
    .filter((message) => message && typeof message.text === "string" && message.text.trim())
    .slice(-MAX_TURNS)
    .map((message) => ({
      role: message.role === "assistant" ? "model" : "user",
      parts: [{ text: String(message.text).slice(0, MAX_CHARS) }],
    }));
  // Gemini expects the conversation to open with the user.
  while (turns.length && turns[0].role !== "user") turns.shift();
  return turns;
}

function textOf(data) {
  const candidate = data?.candidates?.[0];
  const parts = candidate?.content?.parts || [];
  const text = parts
    .map((part) => (typeof part?.text === "string" ? part.text : ""))
    .join("")
    .trim();
  if (!text) {
    const reason = candidate?.finishReason || data?.promptFeedback?.blockReason;
    throw new Error(
      reason ? `Gemini returned no plan (${reason}).` : "Gemini returned an empty plan."
    );
  }
  return text;
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Use POST.", code: "METHOD" });
  }

  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    return res.status(503).json({
      error:
        "The AI endpoint has no Gemini key. Set GEMINI_API_KEY in the deployment environment.",
      code: "NO_KEY",
    });
  }

  if (throttled(clientKey(req))) {
    return res.status(429).json({
      error: "Too many builds from this connection. Wait a few minutes and try again.",
      code: "RATE",
    });
  }

  let contents;
  try {
    const body = readBody(req);
    contents = toContents(body.messages);
  } catch (error) {
    return res.status(400).json({ error: error.message, code: "BODY" });
  }
  if (!contents.length) {
    return res.status(400).json({ error: "A prompt is required.", code: "EMPTY" });
  }

  let response;
  try {
    response = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-goog-api-key": key,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SCENE_SYSTEM_PROMPT }] },
        contents,
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: SCENE_SPEC_SCHEMA,
          temperature: TEMPERATURE,
          maxOutputTokens: MAX_OUTPUT_TOKENS,
        },
      }),
    });
  } catch {
    return res.status(502).json({
      error: "Could not reach Gemini. Check the deployment's network access.",
      code: "UPSTREAM",
    });
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    // Deliberately generic: the upstream body can echo request details.
    console.error("gemini request failed", response.status, detail.slice(0, 400));
    const code = response.status === 429 ? "RATE" : "UPSTREAM";
    return res.status(response.status === 429 ? 429 : 502).json({
      error:
        response.status === 429
          ? "The Gemini quota for this key is exhausted. Try again later."
          : `Gemini rejected the request (${response.status}).`,
      code,
    });
  }

  let text;
  try {
    text = textOf(await response.json());
  } catch (error) {
    return res.status(502).json({ error: error.message, code: "UPSTREAM" });
  }

  try {
    const plan = planFromSpec(text);
    return res.status(200).json({ plan, summary: planToSummary(plan) });
  } catch (error) {
    return res.status(422).json({
      error: error.message,
      code: "INVALID_PLAN",
    });
  }
}
