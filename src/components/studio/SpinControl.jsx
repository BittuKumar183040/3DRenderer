import PropTypes from "prop-types";
import { Pause, Play } from "lucide-react";

/**
 * Play/pause pill for studio animation. It sits in the viewport so motion
 * stays controllable even when the scene and inspector docks are closed.
 */
export default function SpinControl({ playing = false, onToggle, hasMove = false }) {
  const playLabel = hasMove ? "Play motion" : "Play rotors";
  const pauseLabel = hasMove ? "Pause motion" : "Pause rotors";
  const playTitle = hasMove
    ? "Play the scene motion"
    : "Spin the main and tail rotors";
  const pauseTitle = hasMove
    ? "Pause the scene motion"
    : "Pause the main and tail rotors";

  return (
    <div className="studio-spin" role="group" aria-label={hasMove ? "Motion playback" : "Rotor spin"}>
      <button
        type="button"
        className={`studio-spin-toggle${playing ? " is-playing" : ""}`}
        aria-pressed={playing}
        title={playing ? pauseTitle : playTitle}
        onClick={onToggle}
      >
        {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
        <span>{playing ? pauseLabel : playLabel}</span>
      </button>
    </div>
  );
}

SpinControl.propTypes = {
  playing: PropTypes.bool,
  onToggle: PropTypes.func.isRequired,
  hasMove: PropTypes.bool,
};
