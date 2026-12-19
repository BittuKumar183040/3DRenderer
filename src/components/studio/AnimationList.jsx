import PropTypes from "prop-types";
import { Plus, Trash2 } from "lucide-react";
import {
  MAX_SPIN_SPEED,
  createSpin,
  getSpin,
  removeSpin,
  setSpin,
} from "./spinAnimation";
import {
  MAX_SWING_PERIOD,
  MIN_SWING_PERIOD,
  applySwingAt,
  createSwing,
  getSwing,
  removeSwing,
  setSwing,
} from "./swingAnimation";
import {
  MAX_PULSE_AMOUNT,
  MAX_PULSE_PERIOD,
  MIN_PULSE_PERIOD,
  applyPulseAt,
  createPulse,
  getPulse,
  removePulse,
  setPulse,
} from "./pulseAnimation";
import { collectSceneAnimations } from "./sceneAnimations";

const AXES = ["x", "y", "z"];
const DEG = Math.PI / 180;
const toDegrees = (radians) =>
  Math.round(((((radians % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / DEG) % 360);
const fromDegrees = (degrees) => {
  const wrapped = ((Number(degrees) % 360) + 360) % 360;
  return wrapped * DEG;
};

const KIND_LABEL = {
  spin: "Spin",
  swing: "Swing",
  pulse: "Pulse",
};

const KIND_KEY = {
  spin: "studioSpin",
  swing: "studioSwing",
  pulse: "studioPulse",
};

function nodeLabel(node) {
  return node?.name || node?.type || "Object";
}

/**
 * Shows every spin, swing and pulse that touches the selected object with
 * live controls. Template pivots show up here exactly like user-made motion,
 * so animation is always visible and editable from the inspector.
 */
export default function AnimationList({ object, onChange, onNotice }) {
  const animations = collectSceneAnimations(object);

  const commit = () => {
    onChange?.();
  };

  const edit = (entry, patch) => {
    const { node, kind } = entry;
    if (kind === "spin") {
      setSpin(node, { ...getSpin(node), ...patch });
    } else if (kind === "swing") {
      if (setSwing(node, { ...getSwing(node), ...patch })) applySwingAt(node, 0);
    } else if (kind === "pulse") {
      if (setPulse(node, { ...getPulse(node), ...patch })) applyPulseAt(node, 0);
    }
    commit();
  };

  const remove = (entry) => {
    const { node, kind } = entry;
    if (kind === "spin") removeSpin(node);
    if (kind === "swing") removeSwing(node);
    if (kind === "pulse") removePulse(node);
    commit();
    onNotice?.(`Removed the ${kind} animation`);
  };

  const add = (kind) => {
    if (kind === "spin") createSpin(object);
    if (kind === "swing") {
      if (createSwing(object)) applySwingAt(object, 0);
    }
    if (kind === "pulse") {
      if (createPulse(object)) applyPulseAt(object, 0);
    }
    commit();
    onNotice?.(`Added ${kind} animation`);
  };

  const hasOwn = (kind) => Boolean(object?.userData?.[KIND_KEY[kind]]);
  const canAdd = ["spin", "swing", "pulse"].filter((kind) => !hasOwn(kind));

  return (
    <>
      {animations.length > 0 && (
        <div className="anim-list">
          {animations.map((entry) => {
            const label = nodeLabel(entry.node);
            const key = `${entry.kind}-${entry.node.uuid}`;
            if (entry.kind === "spin") {
              const spin = getSpin(entry.node) || entry.value;
              return (
                <div className="anim-card" key={key}>
                  <div className="anim-card-head">
                    <div className="anim-card-title">
                      <span className="anim-card-kind">{KIND_LABEL.spin}</span>
                      <b title={label}>{label}</b>
                    </div>
                    <button
                      type="button"
                      className="motion-remove"
                      title="Remove the spin animation"
                      aria-label={`Remove spin animation on ${label}`}
                      onClick={() => remove(entry)}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                  <label className="inspector-select anim-axis">
                    <span>Axis</span>
                    <select
                      value={spin.axis}
                      aria-label={`Spin axis for ${label}`}
                      onChange={(event) => edit(entry, { axis: event.target.value })}
                    >
                      {AXES.map((axis) => (
                        <option key={axis} value={axis}>
                          {axis.toUpperCase()}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="inspector-slider anim-slider">
                    <span>Speed</span>
                    <input
                      type="range"
                      min={-MAX_SPIN_SPEED}
                      max={MAX_SPIN_SPEED}
                      step={0.1}
                      value={spin.speed}
                      aria-label={`Spin speed for ${label}`}
                      onChange={(event) =>
                        edit(entry, { speed: Number(event.target.value) })
                      }
                    />
                    <b>{spin.speed.toFixed(1)} r/s</b>
                  </label>
                </div>
              );
            }
            if (entry.kind === "swing") {
              const swing = getSwing(entry.node) || entry.value;
              const angle = Math.round(Math.abs(swing.angle) / DEG);
              const phase = toDegrees(swing.phase);
              return (
                <div className="anim-card" key={key}>
                  <div className="anim-card-head">
                    <div className="anim-card-title">
                      <span className="anim-card-kind">{KIND_LABEL.swing}</span>
                      <b title={label}>{label}</b>
                    </div>
                    <button
                      type="button"
                      className="motion-remove"
                      title="Remove the swing animation"
                      aria-label={`Remove swing animation on ${label}`}
                      onClick={() => remove(entry)}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                  <label className="inspector-select anim-axis">
                    <span>Axis</span>
                    <select
                      value={swing.axis}
                      aria-label={`Swing axis for ${label}`}
                      onChange={(event) => edit(entry, { axis: event.target.value })}
                    >
                      {AXES.map((axis) => (
                        <option key={axis} value={axis}>
                          {axis.toUpperCase()}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="inspector-slider anim-slider">
                    <span>Angle</span>
                    <input
                      type="range"
                      min={0}
                      max={90}
                      step={1}
                      value={angle}
                      aria-label={`Swing angle for ${label}`}
                      onChange={(event) =>
                        edit(entry, { angle: Number(event.target.value) * DEG })
                      }
                    />
                    <b>{angle}°</b>
                  </label>
                  <label className="inspector-slider anim-slider">
                    <span>Period</span>
                    <input
                      type="range"
                      min={MIN_SWING_PERIOD}
                      max={MAX_SWING_PERIOD}
                      step={0.1}
                      value={swing.period}
                      aria-label={`Swing period for ${label}`}
                      onChange={(event) =>
                        edit(entry, { period: Number(event.target.value) })
                      }
                    />
                    <b>{swing.period.toFixed(1)}s</b>
                  </label>
                  <label className="inspector-slider anim-slider">
                    <span>Phase</span>
                    <input
                      type="range"
                      min={0}
                      max={360}
                      step={1}
                      value={phase}
                      aria-label={`Swing phase for ${label}`}
                      onChange={(event) =>
                        edit(entry, { phase: fromDegrees(event.target.value) })
                      }
                    />
                    <b>{phase}°</b>
                  </label>
                </div>
              );
            }
            const pulse = getPulse(entry.node) || entry.value;
            const phase = toDegrees(pulse.phase);
            return (
              <div className="anim-card" key={key}>
                <div className="anim-card-head">
                  <div className="anim-card-title">
                    <span className="anim-card-kind">{KIND_LABEL.pulse}</span>
                    <b title={label}>{label}</b>
                  </div>
                  <button
                    type="button"
                    className="motion-remove"
                    title="Remove the pulse animation"
                    aria-label={`Remove pulse animation on ${label}`}
                    onClick={() => remove(entry)}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
                <label className="inspector-slider anim-slider">
                  <span>Amount</span>
                  <input
                    type="range"
                    min={0}
                    max={MAX_PULSE_AMOUNT}
                    step={0.01}
                    value={pulse.amount}
                    aria-label={`Pulse amount for ${label}`}
                    onChange={(event) =>
                      edit(entry, { amount: Number(event.target.value) })
                    }
                  />
                  <b>{Math.round(pulse.amount * 100)}%</b>
                </label>
                <label className="inspector-slider anim-slider">
                  <span>Period</span>
                  <input
                    type="range"
                    min={MIN_PULSE_PERIOD}
                    max={MAX_PULSE_PERIOD}
                    step={0.1}
                    value={pulse.period}
                    aria-label={`Pulse period for ${label}`}
                    onChange={(event) =>
                      edit(entry, { period: Number(event.target.value) })
                    }
                  />
                  <b>{pulse.period.toFixed(1)}s</b>
                </label>
                <label className="inspector-slider anim-slider">
                  <span>Phase</span>
                  <input
                    type="range"
                    min={0}
                    max={360}
                    step={1}
                    value={phase}
                    aria-label={`Pulse phase for ${label}`}
                    onChange={(event) =>
                      edit(entry, { phase: fromDegrees(event.target.value) })
                    }
                  />
                  <b>{phase}°</b>
                </label>
              </div>
            );
          })}
        </div>
      )}

      {canAdd.length > 0 && (
        <div className="inspector-actions anim-add-row">
          {canAdd.map((kind) => (
            <button
              key={kind}
              type="button"
              className="motion-add"
              title={`Add a ${kind} animation to this object`}
              onClick={() => add(kind)}
            >
              <Plus size={12} /> Add {kind}
            </button>
          ))}
        </div>
      )}
    </>
  );
}

AnimationList.propTypes = {
  object: PropTypes.object.isRequired,
  onChange: PropTypes.func,
  onNotice: PropTypes.func,
};
