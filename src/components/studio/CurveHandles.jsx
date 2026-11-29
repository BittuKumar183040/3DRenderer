import { useEffect, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";
import { useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { applyCurveHandle, curveHandles } from "./curves";

const END_COLOR = "#e2493d";
const SHAPE_COLOR = "#7162e8";
const LINE_COLOR = "#9a8ef0";

/**
 * In-canvas control handles for a selected curve. The red handles are the two
 * endings (drag them to extend the curve); the violet ones reshape it. Dragging
 * writes straight back into the curve's stored parameters, so the inspector
 * sliders, the tube geometry and the exported scene all stay in sync.
 *
 * With the select tool (`selectOnly`) the handles are pick-only: clicking one
 * names it and highlights it without changing the curve.
 */
export default function CurveHandles({ object, onChange, selectOnly }) {
  const camera = useThree((state) => state.camera);
  const gl = useThree((state) => state.gl);
  const controls = useThree((state) => state.controls);
  const group = useRef(null);
  const [drag, setDrag] = useState(null);
  const [picked, setPicked] = useState(null);

  const stored = object?.userData?.studioCurve;

  // A different curve (or leaving the select tool) drops the picked anchor.
  useEffect(() => {
    setPicked(null);
  }, [object?.uuid, stored?.key, selectOnly]);
  // `stored` is replaced by every reshape, so it is the only dependency the
  // handle positions need.
  const handles = useMemo(
    () =>
      stored
        ? curveHandles(stored.key, stored.params, stored.offset)
        : { points: [], guide: [] },
    [stored]
  );

  // Keep the handle group glued to the curve without re-parenting anything.
  useFrame(() => {
    if (!group.current || !object) return;
    object.updateWorldMatrix(true, false);
    group.current.matrix.copy(object.matrixWorld);
    group.current.matrixWorldNeedsUpdate = true;
  });

  useEffect(() => {
    if (!drag) return undefined;
    const element = gl.domElement;
    const raycaster = new THREE.Raycaster();
    const plane = new THREE.Plane();
    const direction = new THREE.Vector3();
    const hit = new THREE.Vector3();
    const ndc = new THREE.Vector2();
    const anchor = new THREE.Vector3(...drag.anchor);

    camera.getWorldDirection(direction);
    plane.setFromNormalAndCoplanarPoint(direction, anchor);
    // Orbiting while a handle is held would fight the drag.
    if (controls) controls.enabled = false;

    const move = (event) => {
      const rect = element.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      ndc.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1
      );
      raycaster.setFromCamera(ndc, camera);
      if (!raycaster.ray.intersectPlane(plane, hit)) return;
      object.updateWorldMatrix(true, false);
      applyCurveHandle(object, drag.key, object.worldToLocal(hit.clone()));
      onChange?.();
    };

    const up = () => setDrag(null);

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      if (controls) controls.enabled = true;
    };
  }, [drag, object, camera, gl, controls, onChange]);

  const guideGeometry = useMemo(() => {
    if (!handles.guide.length) return null;
    const byKey = new Map(handles.points.map((point) => [point.key, point]));
    const points = [];
    for (let index = 0; index < handles.guide.length - 1; index += 1) {
      const from = byKey.get(handles.guide[index]);
      const to = byKey.get(handles.guide[index + 1]);
      if (from && to) points.push(...from.position, ...to.position);
    }
    if (!points.length) return null;
    const buffer = new THREE.BufferGeometry();
    buffer.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
    return buffer;
  }, [handles]);

  useEffect(() => () => guideGeometry?.dispose(), [guideGeometry]);

  if (!stored || !handles.points.length) return null;

  return (
    <group
      ref={group}
      name="Studio curve controls"
      matrixAutoUpdate={false}
      renderOrder={1002}
      userData={{ studioOverlay: true }}
    >
      {guideGeometry && (
        <lineSegments geometry={guideGeometry} frustumCulled={false} renderOrder={1001}>
          <lineBasicMaterial
            color={LINE_COLOR}
            transparent
            opacity={0.75}
            depthTest={false}
            depthWrite={false}
            toneMapped={false}
          />
        </lineSegments>
      )}
      {handles.points.map((handle) => {
        const dragged = drag?.key === handle.key;
        const active = picked === handle.key;
        return (
          <group key={handle.key} position={handle.position}>
            {/* Invisible, larger target: the visible dot is only a few pixels. */}
            <mesh
              scale={active ? 1.55 : dragged ? 1.35 : 1}
              onPointerDown={(event) => {
                event.stopPropagation();
                if (selectOnly) {
                  setPicked(handle.key);
                  return;
                }
                const world = new THREE.Vector3();
                event.object.getWorldPosition(world);
                setPicked(null);
                setDrag({ key: handle.key, anchor: world.toArray() });
              }}
              onClick={(event) => event.stopPropagation()}
              onPointerOver={(event) => {
                event.stopPropagation();
                gl.domElement.style.cursor = selectOnly ? "pointer" : "grab";
              }}
              onPointerOut={() => {
                gl.domElement.style.cursor = "";
              }}
            >
              <sphereGeometry args={[0.17, 12, 8]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>
            <mesh
              renderOrder={1002}
              scale={active ? 1.55 : dragged ? 1.35 : 1}
            >
              <sphereGeometry args={[0.07, 16, 12]} />
              <meshBasicMaterial
                color={handle.kind === "end" ? END_COLOR : SHAPE_COLOR}
                depthTest={false}
                depthWrite={false}
                toneMapped={false}
              />
            </mesh>
            {active && (
              <mesh scale={2.1} renderOrder={1003}>
                <sphereGeometry args={[0.07, 16, 12]} />
                <meshBasicMaterial
                  color="#ffffff"
                  wireframe
                  transparent
                  opacity={0.9}
                  depthTest={false}
                  depthWrite={false}
                  toneMapped={false}
                />
              </mesh>
            )}
            {active && (
              <Html
                position={[0.11, 0.11, 0]}
                style={{ pointerEvents: "none" }}
                zIndexRange={[4, 0]}
              >
                <span className="curve-handle-tag">{handle.label || handle.key}</span>
              </Html>
            )}
          </group>
        );
      })}
    </group>
  );
}

CurveHandles.propTypes = {
  object: PropTypes.object,
  onChange: PropTypes.func,
  selectOnly: PropTypes.bool,
};

CurveHandles.defaultProps = {
  object: null,
  onChange: null,
  selectOnly: false,
};
