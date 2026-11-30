import { useEffect, useMemo, useRef } from "react";
import PropTypes from "prop-types";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const RADIUS = 0.275;
const SEGMENTS = 84;
const SCREEN_RADIUS = 16; // pixels, like Blender's cursor
const RED = new THREE.Color("#e2493d");
const WHITE = new THREE.Color("#ffffff");

/** Red/white dashed ring plus crosshair, like the 3D cursor of a DCC tool. */
export default function Cursor3D({ position, visible }) {
  const groupRef = useRef(null);

  const geometry = useMemo(() => {
    const points = [];
    const colors = [];

    const push = (ax, ay, az, bx, by, bz, color) => {
      points.push(ax, ay, az, bx, by, bz);
      colors.push(color.r, color.g, color.b, color.r, color.g, color.b);
    };

    for (let index = 0; index < SEGMENTS; index += 1) {
      const start = (index / SEGMENTS) * Math.PI * 2;
      const end = ((index + 1) / SEGMENTS) * Math.PI * 2;
      push(
        Math.cos(start) * RADIUS,
        0,
        Math.sin(start) * RADIUS,
        Math.cos(end) * RADIUS,
        0,
        Math.sin(end) * RADIUS,
        Math.floor(index / 7) % 2 === 0 ? RED : WHITE
      );
    }

    // Ground-plane crosshair arms, sized with the ring. The vertical line that
    // used to stand on the cursor is gone: it only hid the ring when looking
    // down at the scene.
    const outer = RADIUS + 0.25;
    const inner = RADIUS + 0.07;
    [
      [outer, 0, 0, inner, 0, 0],
      [-outer, 0, 0, -inner, 0, 0],
      [0, 0, outer, 0, 0, inner],
      [0, 0, -outer, 0, 0, -inner],
    ].forEach((line) => {
      push(...line, RED);
    });

    const buffer = new THREE.BufferGeometry();
    buffer.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
    buffer.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    return buffer;
  }, []);

  useEffect(() => () => geometry.dispose(), [geometry]);

  // Blender's cursor keeps the same screen size at every zoom level. Scaling
  // the group by the world size of one pixel at the cursor's distance does
  // exactly that for a perspective camera.
  useFrame(({ camera, size }) => {
    const group = groupRef.current;
    if (!group || !size.height) return;
    const distance = camera.position.distanceTo(group.position);
    const worldPerPixel = camera.isPerspectiveCamera
      ? (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * distance) / size.height
      : 1;
    const scale = (SCREEN_RADIUS * worldPerPixel) / RADIUS;
    group.scale.setScalar(Math.max(scale, 1e-4));
  });

  if (!visible) return null;

  return (
    <group
      ref={groupRef}
      position={position}
      name="3D cursor"
      userData={{ studioSkipRay: true }}
      renderOrder={999}
    >
      <lineSegments geometry={geometry} frustumCulled={false}>
        <lineBasicMaterial vertexColors depthTest={false} transparent opacity={0.95} />
      </lineSegments>
    </group>
  );
}

Cursor3D.propTypes = {
  position: PropTypes.arrayOf(PropTypes.number).isRequired,
  visible: PropTypes.bool,
};
