import { useCallback, useEffect, useRef, useState } from "react";
import { useSceneCommands } from "./sceneCommands";
import { requestScenePlan, hasAiBackend } from "./ai/gemini";
import { planFromSpec, planToCommands, planToSummary } from "./ai/sceneSpec";

let seq = 0;
const nextKey = () => {
  seq += 1;
  return `ai-${seq}`;
};

const GREETING =
  "Describe what to build and it appears as separate, editable meshes. Try “a staircase of 6 steps” or “a round table with 4 legs”.";

/** Conversation turn the model sees: the plan JSON, not just its summary. */
const turnText = (message) =>
  message.role === "assistant" && message.plan
    ? JSON.stringify(message.plan)
    : message.text;

/**
 * Bottom-centre chat that turns a sentence into meshes.
 *
 * It never touches three.js: the model's answer is validated into a plan, the
 * plan becomes scene commands, and the studio page builds it. That keeps the
 * chat as a client of the command layer like every other panel.
 */
export default function AiChat() {
  const commands = useSceneCommands();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState([]);
  const [jsonFor, setJsonFor] = useState(null);
  const logRef = useRef(null);

  useEffect(() => {
    const node = logRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, busy]);

  const send = useCallback(async () => {
    const text = draft.trim();
    if (!text || busy) return;
    if (!commands) {
      setMessages((prev) => [
        ...prev,
        { id: nextKey(), role: "assistant", error: true, text: "The scene is still loading." },
      ]);
      return;
    }

    const pending = [...messages, { id: nextKey(), role: "user", text }];
    setMessages(pending);
    setDraft("");
    setBusy(true);

    try {
      // Past plans go back as JSON so "make it taller" can edit the same shape.
      const turns = pending
        .filter((message) => !message.error)
        .map((message) => ({ role: message.role, text: turnText(message) }));
      let scene = null;
      try {
        scene = commands.describe();
      } catch {
        scene = null;
      }
      if (scene && turns.length) {
        const last = turns[turns.length - 1];
        turns[turns.length - 1] = {
          ...last,
          text: `${last.text}\n\nCurrent scene: ${JSON.stringify(scene)}`,
        };
      }

      const { plan } = await requestScenePlan(turns);
      // The proxy already validated, but a second gate keeps this panel safe
      // if the endpoint is ever swapped for the dev-only direct path.
      const safe = planFromSpec(plan);
      const results = commands.executeAll(planToCommands(safe));
      const failed = results.find((result) => !result.ok);
      if (failed) throw new Error(failed.message);

      setMessages((prev) => [
        ...prev,
        {
          id: nextKey(),
          role: "assistant",
          text: planToSummary(safe),
          plan: safe,
          warnings: safe.warnings,
          results,
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: nextKey(),
          role: "assistant",
          error: true,
          text: error?.message || "Could not build that.",
        },
      ]);
    } finally {
      setBusy(false);
    }
  }, [busy, commands, draft, messages]);

  if (!open) {
    return (
      <div className="ai-chat is-collapsed">
        <button
          type="button"
          className="ai-chat-launch"
          onClick={() => setOpen(true)}
          title="Describe an object and build it with AI"
        >
          <span className="ai-chat-spark" aria-hidden="true">
            ✦
          </span>
          Build with AI
        </button>
      </div>
    );
  }

  return (
    <div className="ai-chat is-open" role="dialog" aria-label="AI scene builder">
      <div className="ai-chat-head">
        <span className="ai-chat-title">Build with AI</span>
        <span className="ai-chat-model">Gemini · JSON meshes</span>
        <button
          type="button"
          className="ai-chat-close"
          onClick={() => setOpen(false)}
          aria-label="Close the AI chat"
          title="Close"
        >
          ×
        </button>
      </div>

      <div className="ai-chat-log" ref={logRef}>
        {messages.length === 0 && !busy && <p className="ai-chat-empty">{GREETING}</p>}

        {messages.map((message) => (
          <div
            key={message.id}
            className={`ai-chat-msg is-${message.role}${message.error ? " is-error" : ""}`}
          >
            <p>{message.text}</p>

            {message.warnings?.length > 0 && (
              <ul className="ai-chat-warn">
                {message.warnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            )}

            {message.plan && (
              <button
                type="button"
                className="ai-chat-json-toggle"
                onClick={() => setJsonFor(jsonFor === message.id ? null : message.id)}
              >
                {jsonFor === message.id ? "Hide JSON" : "View JSON"}
              </button>
            )}

            {message.plan && jsonFor === message.id && (
              <pre className="ai-chat-json">{JSON.stringify(message.plan, null, 2)}</pre>
            )}

            {message.results?.length > 0 && (
              <ul className="ai-chat-results">
                {message.results.map((result, index) => (
                  <li key={`${message.id}-${index}`}>{result.message}</li>
                ))}
              </ul>
            )}
          </div>
        ))}

        {busy && (
          <div className="ai-chat-busy" role="status">
            <i aria-hidden="true" />
            Asking Gemini and building the meshes…
          </div>
        )}
      </div>

      {!hasAiBackend() && (
        <p className="ai-chat-hint">
          Local dev has no /api route. Run `vercel dev`, or set
          VITE_GEMINI_API_KEY in .env.local to test against Gemini directly.
        </p>
      )}

      <form
        className="ai-chat-form"
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
      >
        <textarea
          className="ai-chat-input"
          rows={2}
          value={draft}
          placeholder="e.g. a staircase of 6 steps"
          aria-label="Describe the object to build"
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              send();
            }
          }}
        />
        <button type="submit" className="ai-chat-send" disabled={!draft.trim() || busy}>
          {busy ? "…" : "Build"}
        </button>
      </form>
    </div>
  );
}
