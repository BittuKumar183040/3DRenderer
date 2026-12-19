import PropTypes from "prop-types";
import { Pause, Play } from "lucide-react";

/**
 * Play/pause pill for built-in template motion. It sits in the viewport so
 * the animation stays controllable even when the scene and inspector docks
 * are closed.
 */
export default function SpinControl({ playing = false, onToggle }) {
  return (
    <div className="studio-spin" role="group" aria-label="Rotor spin">
      <button
        type="button"
        className={`studio-spin-toggle${playing ? " is-playing" : ""}`}
        aria-pressed={playing}
        title={playing ? "Pause the main and tail rotors" : "Spin the main and tail rotors"}
        onClick={onToggle}
      >
        {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
        <span>{playing ? "Pause rotors" : "Play rotors"}</span>
      </button>
    </div>
  );
}

SpinControl.propTypes = {
  playing: PropTypes.bool,
  onToggle: PropTypes.func.isRequired,
};
