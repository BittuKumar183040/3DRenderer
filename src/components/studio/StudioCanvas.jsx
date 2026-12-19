import { Suspense, useCallback, useEffect, useMemo, useRef } from "react";
import PropTypes from "prop-types";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import CameraRig from "../renderer/Studio/shell/CameraRig";
import Gizmo from "../renderer/Studio/shell/Gizmo";
import IsolateObject from "../renderer/Studio/shell/IsolateObject";
import SceneCapture from "../renderer/Studio/shell/SceneCapture";
import SelectionOutline from "../renderer/Studio/shell/SelectionOutline";
import { AnimationTicker } from "../renderer/Studio/shell/AnimationPanel";
import ModelInstance from "./ModelInstance";
import SceneHelpers from "./SceneHelpers";
import { consumePointerDrag } from "./pointerDrag";
import Cursor3D from "./Cursor3D";
import StudioGrid from "./StudioGrid";
import CurveHandles from "./CurveHandles";
import TransformGizmo from "./TransformGizmo";
import { MODEL_TARGET_SIZE } from "./loadModel";
import { advanceSpin, collectSpinNodes } from "./spinAnimation";
import { advanceSwing, collectSwingNodes } from "./swingAnimation";
import { advancePulses, collectPulseNodes } from "./pulseAnimation";
import { advanceMoves, collectMoveNodes } from "./motionAnimation";

const HALF_MODEL = MODEL_TARGET_SIZE / 2;

/**
 * Frames every loaded model in the viewport. Runs only when the set of loaded
 * models changes (or the user asks to refit), so orbiting and editing a model
 * is never interrupted.
 */
function FrameAll({ models, readyKey, fitKey }) {
  const camera = useThree((state) => state.camera);
  const controls = useThree((state) => state.controls);

  useEffect(() => {
    if (!controls) return;
    // Every model is normalized to MODEL_TARGET_SIZE and centered in X/Z with
    // its base at position.y, so fit the placement instead of relying on scene
    // matrices, which are still stale on the frame a model reports ready.
    const box = new THREE.Box3();
    models.forEach((model) => {
      // Lamps, text and curves are not model-sized, so adding one should not
      // reframe the camera around the model footprint.
      if (!model.object || model.light || model.text || model.curve) return;
      // Built groups (templates, AI plans, booleans) have real geometry right
      // away and may be much larger than one normalized model, so frame their
      // real bounds. Files fall back to the normalized model footprint until
      // their geometry has loaded.
      const bounds = new THREE.Box3().setFromObject(model.object);
      if (!bounds.isEmpty()) {
        box.union(bounds);
        return;
      }
      const { x, y, z } = model.object.position;
      box.expandByPoint(new THREE.Vector3(x - HALF_MODEL, y, z - HALF_MODEL));
      box.expandByPoint(
        new THREE.Vector3(x + HALF_MODEL, y + MODEL_TARGET_SIZE, z + HALF_MODEL)
      );
    });

    if (box.isEmpty()) {
      controls.target.set(0, 1.2, 0);
      camera.position.set(9, 7, 11);
      camera.lookAt(0, 1.2, 0);
      controls.update();
      return;
    }

    const sphere = box.getBoundingSphere(new THREE.Sphere());
    const direction = new THREE.Vector3(1, 0.72, 1).normalize();
    const verticalFov = (camera.fov * Math.PI) / 180;
    // Narrow (portrait) viewports are limited by the horizontal field of view.
    const horizontalFov = 2 * Math.atan(Math.tan(verticalFov / 2) * camera.aspect);
    const fitFov = Math.min(verticalFov, horizontalFov);
    const distance =
      Math.max((sphere.radius + 0.8) / Math.sin(fitFov / 2), 5) * 1.08;

    controls.target.copy(sphere.center);
    camera.position.copy(sphere.center).addScaledVector(direction, distance);
    camera.lookAt(sphere.center);
    controls.update();
    // readyKey/fitKey are the intentional refit triggers; models is read live
    // so moving or editing a model does not yank the camera.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [readyKey, fitKey, camera, controls]);

  return null;
}

FrameAll.propTypes = {
  models: PropTypes.array.isRequired,
  readyKey: PropTypes.string.isRequired,
  fitKey: PropTypes.number.isRequired,
};

/** Turns every template spin pivot while playback is on. */
function SpinTicker({ objects, playing }) {
  const nodes = useMemo(() => collectSpinNodes(objects), [objects]);

  useFrame((_, delta) => {
    if (playing) advanceSpin(nodes, delta);
  });

  return null;
}

SpinTicker.propTypes = {
  objects: PropTypes.array.isRequired,
  playing: PropTypes.bool,
};

SpinTicker.defaultProps = {
  playing: false,
};

/** Rocks every swing pivot while playback is on. */
function SwingTicker({ objects, playing }) {
  const nodes = useMemo(() => collectSwingNodes(objects), [objects]);
  const elapsed = useRef(0);
  const wasPlaying = useRef(false);

  useEffect(() => {
    // Each Play starts every swing at its built starting pose again.
    if (playing && !wasPlaying.current) elapsed.current = 0;
    wasPlaying.current = playing;
  }, [playing]);

  useFrame((_, delta) => {
    if (!playing || !nodes.length) return;
    elapsed.current = advanceSwing(nodes, elapsed.current, delta);
  });

  return null;
}

SwingTicker.propTypes = {
  objects: PropTypes.array.isRequired,
  playing: PropTypes.bool,
};

SwingTicker.defaultProps = {
  playing: false,
};

/** Moves objects with an A → B → A loop while playback is on. */
function MoveTicker({ objects, playing }) {
  const nodes = useMemo(() => collectMoveNodes(objects), [objects]);
  const elapsed = useRef(0);
  const wasPlaying = useRef(false);

  useEffect(() => {
    // Each Play starts every loop at A again.
    if (playing && !wasPlaying.current) elapsed.current = 0;
    wasPlaying.current = playing;
  }, [playing]);

  useFrame((_, delta) => {
    if (!playing || !nodes.length) return;
    elapsed.current = advanceMoves(nodes, elapsed.current, delta);
  });

  return null;
}

MoveTicker.propTypes = {
  objects: PropTypes.array.isRequired,
  playing: PropTypes.bool,
};

MoveTicker.defaultProps = {
  playing: false,
};

/** Grows and shrinks every pulse object while playback is on. */
function PulseTicker({ objects, playing }) {
  const nodes = useMemo(() => collectPulseNodes(objects), [objects]);
  const elapsed = useRef(0);
  const wasPlaying = useRef(false);

  useEffect(() => {
    // Each Play starts every pulse at its built pose again.
    if (playing && !wasPlaying.current) elapsed.current = 0;
    wasPlaying.current = playing;
  }, [playing]);

  useFrame((_, delta) => {
    if (!playing || !nodes.length) return;
    elapsed.current = advancePulses(nodes, elapsed.current, delta);
  });

  return null;
}

PulseTicker.propTypes = {
  objects: PropTypes.array.isRequired,
  playing: PropTypes.bool,
};

PulseTicker.defaultProps = {
  playing: false,
};

/**
 * Places the 3D cursor: right-click (without dragging) or hold the left button
 * for three seconds. Picks the surface under the pointer, falling back to the
 * ground plane.
 */
function CursorPointer({ objects, enabled, onPlace, onHold, onContextMenu }) {
  const gl = useThree((state) => state.gl);
  const camera = useThree((state) => state.camera);
  const objectsRef = useRef(objects);

  useEffect(() => {
    objectsRef.current = objects;
  }, [objects]);

  useEffect(() => {
    if (!enabled) return undefined;
    const element = gl.domElement;
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const holdMs = 3000;
    // The hold hint waits a moment so it does not flash while the user is
    // just orbiting or dragging in the viewport.
    const hintDelayMs = 650;
    let holdTimer = 0;
    let hintTimer = 0;
    let holdStart = null;
    let holdPoint = null;
    let rightStart = null;
    // Pointers currently down on the canvas. A second finger means the user is
    // pinching or two-finger orbiting the view, which must never count as a
    // cursor hold, so the whole gesture is cancelled until every finger lifts.
    const activePointers = new Set();
    let multiTouch = false;

    const pointAt = ({ clientX, clientY }) => {
      const rect = element.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      pointer.set(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
      );
      raycaster.setFromCamera(pointer, camera);
      const targets = objectsRef.current.filter(Boolean);
      const hits = targets.length ? raycaster.intersectObjects(targets, true) : [];
      // Gizmos are drawn on top, so the cursor must land on real geometry.
      const isGizmo = (object) => {
        for (let node = object; node; node = node.parent) {
          if (node.name === "Studio helpers") return true;
          if (node.userData?.studioHelper || node.userData?.studioSkipRay) return true;
        }
        return false;
      };
      const surface = hits.find(
        (hit) => hit.object.isMesh && hit.object.visible && !isGizmo(hit.object)
      );
      if (surface) return { point: surface.point.clone(), object: surface.object };
      const point = new THREE.Vector3();
      if (!raycaster.ray.intersectPlane(ground, point)) return null;
      if (camera.position.distanceTo(point) > 260) return null;
      return { point, object: null };
    };

    const place = (hit) => {
      if (hit?.point) onPlace([hit.point.x, hit.point.y, hit.point.z]);
    };

    const stopHold = () => {
      if (holdTimer) window.clearTimeout(holdTimer);
      if (hintTimer) window.clearTimeout(hintTimer);
      holdTimer = 0;
      hintTimer = 0;
      holdStart = null;
      holdPoint = null;
      onHold(false);
    };

    const handleDown = (event) => {
      activePointers.add(event.pointerId);
      if (activePointers.size > 1) {
        // Pinch zoom / two-finger orbit: abort the hold for good.
        multiTouch = true;
        stopHold();
        return;
      }
      if (event.button === 2) {
        rightStart = { x: event.clientX, y: event.clientY };
        return;
      }
      if (event.button !== 0) return;
      holdStart = { x: event.clientX, y: event.clientY };
      holdPoint = { clientX: event.clientX, clientY: event.clientY };
      hintTimer = window.setTimeout(() => onHold(true), hintDelayMs);
      holdTimer = window.setTimeout(() => {
        const point = pointAt(holdPoint);
        stopHold();
        place(point);
      }, holdMs);
    };

    const handleMove = (event) => {
      if (multiTouch || activePointers.size > 1) {
        stopHold();
        return;
      }
      holdPoint = { clientX: event.clientX, clientY: event.clientY };
      if (
        holdStart &&
        Math.hypot(event.clientX - holdStart.x, event.clientY - holdStart.y) > 6
      ) {
        stopHold();
      }
    };

    const handleUp = (event) => {
      activePointers.delete(event.pointerId);
      if (multiTouch) {
        if (activePointers.size === 0) multiTouch = false;
        rightStart = null;
        stopHold();
        return;
      }
      if (event.button === 2) {
        const start = rightStart;
        rightStart = null;
        if (!start || Math.hypot(event.clientX - start.x, event.clientY - start.y) > 6) {
          return;
        }
        const hit = pointAt(event);
        // Shift+right-click keeps the quick cursor placement; a plain right
        // click opens the scene context menu, which can also place the cursor.
        if (event.shiftKey) place(hit);
        else {
          onContextMenu?.({
            x: event.clientX,
            y: event.clientY,
            point: hit?.point ? hit.point.toArray() : null,
            object: hit?.object || null,
          });
        }
        return;
      }
      if (event.button === 0) stopHold();
    };

    const handleContextMenu = (event) => event.preventDefault();

    // A hold ends wherever the pointer is released, and a browser switch or a
    // cancelled touch must never leave the hint on screen.
    const handleWindowUp = (event) => {
      activePointers.delete(event.pointerId);
      if (activePointers.size === 0) multiTouch = false;
      if (!element.contains(event.target)) stopHold();
    };
    const abortHold = () => {
      activePointers.clear();
      multiTouch = false;
      rightStart = null;
      stopHold();
    };

    // A cancelled pointer never reports pointerup, so its id must be dropped
    // here or the next single tap would still look like a two-finger gesture.
    const handleCancel = (event) => {
      if (event?.pointerId !== undefined) activePointers.delete(event.pointerId);
      if (activePointers.size === 0) multiTouch = false;
      rightStart = null;
      stopHold();
    };

    element.addEventListener("pointerdown", handleDown);
    element.addEventListener("pointermove", handleMove);
    element.addEventListener("pointerup", handleUp);
    element.addEventListener("pointercancel", handleCancel);
    element.addEventListener("pointerleave", stopHold);
    element.addEventListener("contextmenu", handleContextMenu);
    window.addEventListener("pointerup", handleWindowUp);
          window.addEventListener("pointercancel", handleCancel);
    window.addEventListener("blur", abortHold);

    return () => {
      stopHold();
      element.removeEventListener("pointerdown", handleDown);
      element.removeEventListener("pointermove", handleMove);
      element.removeEventListener("pointerup", handleUp);
      element.removeEventListener("pointercancel", handleCancel);
      element.removeEventListener("pointerleave", stopHold);
      element.removeEventListener("contextmenu", handleContextMenu);
      window.removeEventListener("pointerup", handleWindowUp);
      window.removeEventListener("pointercancel", handleCancel);
      window.removeEventListener("blur", abortHold);
    };
  }, [enabled, gl, camera, onPlace, onHold, onContextMenu]);

  return null;
}

CursorPointer.propTypes = {
  objects: PropTypes.array.isRequired,
  enabled: PropTypes.bool,
  onPlace: PropTypes.func.isRequired,
  onHold: PropTypes.func.isRequired,
  onContextMenu: PropTypes.func,
};

/** Exposes the orbit target so the Cursor menu can snap to the view centre. */
function CursorBridge({ apiRef }) {
  const controls = useThree((state) => state.controls);

  useEffect(() => {
    if (!apiRef) return undefined;
    apiRef.current = {
      center: () => (controls?.target ? controls.target.toArray() : [0, 0, 0]),
    };
    return () => {
      apiRef.current = null;
    };
  }, [apiRef, controls]);

  return null;
}

CursorBridge.propTypes = {
  apiRef: PropTypes.shape({ current: PropTypes.any }),
};

/** Exposes a camera framing helper for the selection inspector. */
function FocusBridge({ apiRef }) {
  const camera = useThree((state) => state.camera);
  const controls = useThree((state) => state.controls);

  useEffect(() => {
    if (!apiRef) return undefined;
    apiRef.current = {
      focus: (object) => {
        if (!object || !controls) return;
        object.updateWorldMatrix(true, false);
        const box = new THREE.Box3().setFromObject(object);
        const sphere = new THREE.Sphere();
        if (box.isEmpty()) {
          // Lamps and cameras carry no geometry; frame the gizmo position
          // instead of refusing to move the camera.
          let anchor = null;
          object.traverse((node) => {
            if (!anchor && (node.isLight || node.isCamera)) anchor = node;
          });
          const center = new THREE.Vector3();
          if (anchor) anchor.getWorldPosition(center);
          else object.getWorldPosition(center);
          sphere.set(center, 0.9);
        } else {
          box.getBoundingSphere(sphere);
        }
        const direction = camera.position.clone().sub(controls.target);
        if (direction.lengthSq() < 1e-6) direction.set(1, 0.72, 1);
        direction.normalize();
        const verticalFov = (camera.fov * Math.PI) / 180;
        const horizontalFov = 2 * Math.atan(Math.tan(verticalFov / 2) * camera.aspect);
        const distance =
          ((sphere.radius + 0.6) / Math.sin(Math.min(verticalFov, horizontalFov) / 2)) *
          1.15;
        controls.target.copy(sphere.center);
        camera.position
          .copy(sphere.center)
          .addScaledVector(direction, Math.max(distance, 2));
        camera.lookAt(sphere.center);
        controls.update();
      },
    };
    return () => {
      apiRef.current = null;
    };
  }, [apiRef, camera, controls]);

  return null;
}

FocusBridge.propTypes = {
  apiRef: PropTypes.shape({ current: PropTypes.any }),
};

/**
 * Fits the shadow camera of every shadow-casting light to the scene it has to
 * cover.
 *
 * A light only casts inside its shadow camera, so a fixed box is wrong twice
 * over: content larger than the box (a 20 x 20 floor with a lamp that used to
 * cover 18 x 18) gets no shadow at all, and a lamp that happens to sit next to
 * a caster leaves part of that caster in front of the near plane, which is
 * dropped from the shadow map and leaves a hard, fully lit gap where the
 * shadow should be. Both show up as a bright wedge between an object and its
 * shadow. Blender solves this with an effectively unbounded sun; here the box
 * and the depth range are recomputed from the visible meshes instead.
 */
function ShadowFit() {
  const scene = useThree((state) => state.scene);
  const scratch = useMemo(
    () => ({
      box: new THREE.Box3(),
      sphere: new THREE.Sphere(),
      lightPos: new THREE.Vector3(),
      targetPos: new THREE.Vector3(),
      axis: new THREE.Vector3(),
      offset: new THREE.Vector3(),
      lights: [],
      frame: 0,
    }),
    []
  );

  useFrame(() => {
    // Objects get added, moved and deleted while the user works, so refit
    // often enough to follow them without doing it every frame.
    scratch.frame += 1;
    if (scratch.frame % 8 !== 1) return;

    scratch.box.makeEmpty();
    scene.traverse((node) => {
      if (!node.isMesh || !node.visible) return;
      if (node.userData?.studioHelper) return;
      if (!node.castShadow && !node.receiveShadow) return;
      scratch.box.expandByObject(node);
    });
    if (scratch.box.isEmpty()) return;
    scratch.box.getBoundingSphere(scratch.sphere);
    const radius = Math.max(scratch.sphere.radius, 0.5) + 0.5;

    scratch.lights.length = 0;
    scene.traverse((node) => {
      if (node.isLight && node.castShadow && node.shadow) scratch.lights.push(node);
    });

    scratch.lights.forEach((light) => {
      light.getWorldPosition(scratch.lightPos);
      if (light.target) {
        light.target.getWorldPosition(scratch.targetPos);
      } else {
        scratch.targetPos.set(0, 0, 0);
      }
      scratch.axis.copy(scratch.targetPos).sub(scratch.lightPos);
      if (scratch.axis.lengthSq() < 1e-6) scratch.axis.set(0, -1, 0);
      scratch.axis.normalize();

      const camera = light.shadow.camera;

      if (camera.isPerspectiveCamera) {
        // A point lamp records its shadow as six 90 degree cube faces, so a
        // fragment is covered when its *distance* from the lamp is inside
        // [near, far]. Measuring the scene along the lamp's aim direction (the
        // directional-light formula) under-covers the moment the lamp is off
        // to the side of the scene, and every floor fragment past that far
        // plane is drawn fully lit - a bright band or line on the floor.
        const distance = scratch.lightPos.distanceTo(scratch.sphere.center);
        const near = Math.max(0.05, distance - radius);
        const far = Math.max(near + 1, distance + radius + 1);
        // Spot lamps keep their cone; only the depth range has to follow.
        if (Math.abs(camera.near - near) < 1e-3 && Math.abs(camera.far - far) < 1e-3) return;
        camera.near = near;
        camera.far = far;
        camera.updateProjectionMatrix();
        return;
      }

      scratch.offset.copy(scratch.sphere.center).sub(scratch.lightPos);
      const along = scratch.offset.dot(scratch.axis);
      scratch.offset.addScaledVector(scratch.axis, -along);
      // Sideways distance between the light axis and the scene, so a box
      // centred on the axis still covers the whole sphere.
      const across = scratch.offset.length();
      const half = radius + across;
      const near = Math.max(0.1, along - radius);
      const far = Math.max(near + 1, along + radius + 1);

      if (
        Math.abs(camera.left + half) < 1e-3 &&
        Math.abs(camera.right - half) < 1e-3 &&
        Math.abs(camera.top - half) < 1e-3 &&
        Math.abs(camera.bottom + half) < 1e-3 &&
        Math.abs(camera.near - near) < 1e-3 &&
        Math.abs(camera.far - far) < 1e-3
      ) {
        return;
      }
      camera.left = -half;
      camera.right = half;
      camera.top = half;
      camera.bottom = -half;
      camera.near = near;
      camera.far = far;
      camera.updateProjectionMatrix();
    });
  });

  return null;
}

export default function StudioCanvas({
  models,
  sceneRoot,
  brightness,
  view,
  cursor,
  cameraView,
  fitKey,
  readyKey,
  selected,
  selection,
  transformMode,
  motionPlaying = false,
  scenePanelOpen,
  cursorApi,
  focusApi,
  editable = true,
  onSelect,
  onReady,
  onDetach,
  onError,
  onScene,
  onPlaceCursor,
  onCursorHold,
  onContextMenu,
  onCurveChange,
}) {
  const gizmoBusy = useRef(false);
  const objects = useMemo(
    () => models.map((model) => model.object).filter(Boolean),
    [models]
  );
  const mixers = useMemo(
    () => models.map((model) => model.object?.userData?.studioMixer).filter(Boolean),
    [models]
  );

  const handleBusy = useCallback((busy) => {
    gizmoBusy.current = busy;
  }, []);

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      gl={{ preserveDrawingBuffer: true, antialias: true }}
      camera={{ position: [9, 7, 11], fov: 45, near: 0.1, far: 2000 }}
      onPointerMissed={(event) => {
        if (consumePointerDrag()) return;
        if (!gizmoBusy.current) onSelect(null, event);
      }}
    >
      <color attach="background" args={["#eef0f6"]} />
      <ambientLight intensity={brightness * 0.55} />
      <hemisphereLight args={["#ffffff", "#bfc4d6", brightness * 0.55]} />
      <directionalLight
        castShadow
        position={[6, 10, 7]}
        intensity={brightness * 1.7}
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0006}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-camera-near={0.5}
        shadow-camera-far={40}
      />
      <directionalLight position={[-8, 5, -6]} intensity={brightness * 0.7} />
      <ShadowFit />

      <OrbitControls
        makeDefault
        autoRotate={view.autoRotate}
        autoRotateSpeed={1.2}
        maxDistance={800}
      />
      <CameraRig view={cameraView} />

      <Suspense fallback={null}>
        {models.map((model) => (
          <ModelInstance
            key={model.id}
            model={model}
            selectedParent={selection?.length === 1 ? selected : null}
            position={model.position}
            onReady={onReady}
            onDetach={onDetach}
            onError={onError}
            onSelect={onSelect}
          />
        ))}
      </Suspense>

      {view.grid && <StudioGrid />}

      {view.helpers && (
        <SceneHelpers models={models} selected={selected} onSelect={onSelect} />
      )}
      <AnimationTicker mixers={mixers} />
      <SpinTicker objects={objects} playing={motionPlaying} />
      <SwingTicker objects={objects} playing={motionPlaying} />
      <PulseTicker objects={objects} playing={motionPlaying} />
      <MoveTicker objects={objects} playing={motionPlaying} />

      {editable && (
        <>
          <Cursor3D position={cursor} visible={view.cursor} />
          <CursorPointer
            objects={objects}
            enabled={view.cursor}
            onPlace={onPlaceCursor}
            onHold={onCursorHold}
            onContextMenu={onContextMenu}
          />
          <CursorBridge apiRef={cursorApi} />
          {selected?.userData?.studioCurve && (
            <CurveHandles
              object={selected}
              onChange={onCurveChange}
              selectOnly={transformMode === "select"}
            />
          )}
          <TransformGizmo
            object={selected}
            mode={transformMode}
            onBusyChange={handleBusy}
          />
        </>
      )}
      <FocusBridge apiRef={focusApi} />

      <IsolateObject enabled={view.isolate} root={sceneRoot} selected={selected} />
      <SceneCapture onScene={onScene} />
      {(selection?.length ? selection : [selected]).filter(Boolean).map((object) => (
        <SelectionOutline key={object.uuid} object={object} />
      ))}
      <Gizmo leftPanelOpen={scenePanelOpen} />
      <FrameAll models={models} readyKey={readyKey} fitKey={fitKey} />
    </Canvas>
  );
}

StudioCanvas.propTypes = {
  models: PropTypes.array.isRequired,
  sceneRoot: PropTypes.object,
  brightness: PropTypes.number.isRequired,
  view: PropTypes.shape({
    grid: PropTypes.bool,
    isolate: PropTypes.bool,
    wireframe: PropTypes.bool,
    autoRotate: PropTypes.bool,
    cursor: PropTypes.bool,
    helpers: PropTypes.bool,
  }).isRequired,
  cursor: PropTypes.arrayOf(PropTypes.number).isRequired,
  cameraView: PropTypes.shape({ dir: PropTypes.string, n: PropTypes.number }).isRequired,
  fitKey: PropTypes.number.isRequired,
  readyKey: PropTypes.string.isRequired,
  selected: PropTypes.object,
  selection: PropTypes.arrayOf(PropTypes.object),
  transformMode: PropTypes.oneOf(["select", "translate", "rotate", "scale"]).isRequired,
  motionPlaying: PropTypes.bool,
  scenePanelOpen: PropTypes.bool,
  cursorApi: PropTypes.shape({ current: PropTypes.any }),
  focusApi: PropTypes.shape({ current: PropTypes.any }),
  editable: PropTypes.bool,
  onSelect: PropTypes.func.isRequired,
  onReady: PropTypes.func.isRequired,
  onDetach: PropTypes.func.isRequired,
  onError: PropTypes.func.isRequired,
  onScene: PropTypes.func.isRequired,
  onPlaceCursor: PropTypes.func.isRequired,
  onCursorHold: PropTypes.func.isRequired,
  onContextMenu: PropTypes.func,
  onCurveChange: PropTypes.func,
};
