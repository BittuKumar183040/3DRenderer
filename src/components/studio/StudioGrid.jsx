import { useEffect, useMemo, useRef } from "react";
import PropTypes from "prop-types";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Infinite ground grid with Blender-style level of detail.
 *
 * The classic shader grid draws one cell size, so zooming out makes the lines
 * merge into a solid block and zooming in runs out of detail. Here the cell
 * size is chosen per fragment from how many world units one screen pixel
 * covers: the finest visible cell is kept around 20 px. Three consecutive
 * levels (1x, 10x, 100x) cross-fade as the camera moves, so the grid gains a
 * finer subdivision when you zoom in and drops it when you zoom out.
 */
const vertexShader = /* glsl */ `
  varying vec3 vWorld;

  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vWorld;

  uniform vec3 uCellColor;
  uniform vec3 uSectionColor;
  uniform vec2 uResolution;
  uniform float uTanHalfFov;
  uniform float uFadeDistance;
  uniform float uFadeStrength;
  uniform float uBase;

  // One antialiased line lattice; thickness is measured in pixels.
  float lattice(vec2 coord, float spacing, float thickness) {
    vec2 c = coord / spacing;
    vec2 width = max(fwidth(c), vec2(1e-6));
    vec2 g = abs(fract(c - 0.5) - 0.5) / width;
    float line = min(g.x, g.y) / thickness;
    return 1.0 - min(line, 1.0);
  }

  void main() {
    float dist = max(distance(vWorld, cameraPosition), 0.001);
    float pixelSize = 2.0 * dist * uTanHalfFov / max(uResolution.y, 1.0);

    // Smallest cell that still reads as a grid on screen (~26 px), expressed
    // in decades so levels can cross-fade continuously.
    float wanted = pixelSize * 26.0;
    float level = clamp(log(max(wanted / uBase, 1e-6)) / log(10.0), -3.0, 7.0);
    float decade = floor(level);
    float t = clamp(level - decade, 0.0, 1.0);
    float cell = uBase * pow(10.0, decade);

    vec2 p = vWorld.xz;
    float gFine = lattice(p, cell, 1.0);
    float gMid = lattice(p, cell * 10.0, 1.35);
    float gCoarse = lattice(p, cell * 100.0, 1.7);

    // As the camera pulls back, the fine lattice fades out, the middle lattice
    // takes its place and a new coarse lattice fades in. The fine lattice also
    // loses opacity once its cells are only a few pixels wide, which is what
    // keeps the grid from turning into moire when it gets dense.
    float finePx = cell / max(pixelSize, 1e-6);
    float fineFade = smoothstep(5.0, 16.0, finePx);
    float promote = smoothstep(0.55, 1.0, t);
    float aFine = 0.65 * fineFade;
    float aMid = mix(0.95, 0.65, promote);
    float aCoarse = 0.95 * promote;

    float wFine = gFine * aFine;
    float wMid = gMid * aMid;
    float wCoarse = gCoarse * aCoarse;

    float weight = wFine + wMid + wCoarse;
    vec3 color = uCellColor * wFine;
    color += mix(uSectionColor, uCellColor, t) * wMid;
    color += uSectionColor * wCoarse;
    if (weight > 1e-4) color /= weight;

    float alpha = 1.0 - (1.0 - wFine) * (1.0 - wMid) * (1.0 - wCoarse);
    float fade = pow(clamp(1.0 - dist / uFadeDistance, 0.0, 1.0), uFadeStrength);

    gl_FragColor = vec4(color, alpha * fade);
    if (gl_FragColor.a <= 0.002) discard;

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export default function StudioGrid({
  cellColor = "#cdcedb",
  sectionColor = "#b3abdd",
  base = 1,
  fadeStrength = 1.4,
}) {
  const meshRef = useRef(null);
  const controls = useThree((state) => state.controls);
  const size = useThree((state) => state.size);

  const uniforms = useMemo(
    () => ({
      uCellColor: { value: new THREE.Color(cellColor) },
      uSectionColor: { value: new THREE.Color(sectionColor) },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uTanHalfFov: { value: Math.tan(THREE.MathUtils.degToRad(22.5)) },
      uFadeDistance: { value: 60 },
      uFadeStrength: { value: fadeStrength },
      uBase: { value: base },
    }),
    // Colors/base/fade strength are static for the lifetime of the grid.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    uniforms.uResolution.value.set(size.width, size.height);
  }, [size, uniforms]);

  useEffect(() => {
    uniforms.uCellColor.value.set(cellColor);
    uniforms.uSectionColor.value.set(sectionColor);
    uniforms.uBase.value = base;
    uniforms.uFadeStrength.value = fadeStrength;
  }, [cellColor, sectionColor, base, fadeStrength, uniforms]);

  const origin = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ camera }) => {
    const target = controls?.target || origin;
    const distance = camera.position.distanceTo(target);
    // Fade well before the plane ends so its edge never shows at the horizon.
    const fadeDistance = Math.max(50, distance * 5);
    const radius = fadeDistance * 4;

    uniforms.uFadeDistance.value = fadeDistance;
    uniforms.uTanHalfFov.value = camera.isPerspectiveCamera
      ? Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2)
      : 1;

    const mesh = meshRef.current;
    if (!mesh) return;
    // Blender-like rule: while the camera is above the floor the grid must
    // never paint over objects standing on it, so it is drawn before every
    // other transparent object. From below the floor the plane genuinely sits
    // between the camera and the scene, so it is drawn last and depth-tested
    // instead; models with BLEND materials write depth (see ModelInstance) so
    // lines behind them stay hidden and lines in front of them draw over.
    mesh.renderOrder = camera.position.y < 0 ? 1 : -1;
    // Follow the orbit target so the plane stays "infinite" no matter how far
    // the user drags the view.
    mesh.position.set(target.x, -0.005, target.z);
    mesh.scale.set(radius * 2, radius * 2, 1);
  });

  return (
    <mesh
      ref={meshRef}
      name="Studio grid"
      rotation-x={-Math.PI / 2}
      frustumCulled={false}
      // Order is decided per frame from the camera side of the floor (above:
      // drawn first, below: drawn last so the plane can occlude and be
      // occluded correctly). Gizmos and helpers use much higher orders.
      renderOrder={-1}
    >
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
        polygonOffset
        polygonOffsetFactor={1}
        polygonOffsetUnits={1}
      />
    </mesh>
  );
}

StudioGrid.propTypes = {
  cellColor: PropTypes.string,
  sectionColor: PropTypes.string,
  base: PropTypes.number,
  fadeStrength: PropTypes.number,
};
