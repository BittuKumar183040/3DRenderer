import PropTypes from "prop-types";

export default function OriginControl({ onChange }) {
  return (
    <label className="inspector-material-preset">
      Set origin
      <select value="" onChange={(event) => onChange(event.target.value)}>
        <option value="" disabled>Choose position</option>
        {["Left", "Top", "Right", "Bottom", "Middle", "3D cursor"].map((position) => (
          <option key={position}>{position}</option>
        ))}
      </select>
    </label>
  );
}

OriginControl.propTypes = { onChange: PropTypes.func.isRequired };
