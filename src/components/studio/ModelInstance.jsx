import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import * as THREE from "three";
import { clone as cloneSkeleton } from "three/examples/jsm/utils/SkeletonUtils.js";
import { createPrimitive } from "./primitives";
import { createLight } from "./lights";
import { createCurve } from "./curves";
import { createText } from "./texts";
import { loadModel, normalizeModel } from "./loadModel";
import { consumePointerDrag } from "./pointerDrag";

/** Locally built objects (mesh, lamp, text, curve, group) need no file loading. */
function buildObject(model) {
  if (model.builtObject) return model.builtObject;
  if (model.primitive) return createPrimitive(model.primitive, model.params);
  if (model.light) return createLight(model.light);
  if (model.curve) return createCurve(model.curve, model.params);
  if (model.text || model.textOptions) {
    return createText(model.textOptions || model.text);
  }
  return null;
}

/**
 * One model placed on the studio canvas — either a loaded file or a built-in
 * object. The built or loaded object itself is the model root, so every
 * insertion is a single scene-tree row instead of a wrapper group around the
 * real object.
 */
export default function ModelInstance({
  model,
  selectedParent,
  position,
  onReady,
  onDetach,
  onSelect,
  onError,
}) {
  const [object, setObject] = useState(null);
  const positionRef = useRef(position);
  const firstClick = useRef(null);

  useEffect(() => {
    positionRef.current = position;
  }, [position]);

  useEffect(() => {
    let active = true;
    setObject(null);
    const offset = new THREE.Vector3(...positionRef.current);

    Promise.resolve(buildObject(model))
      .then((built) => {
        if (!active || !built) return;
        built.position.add(offset);
        setObject(built);
      })
      .catch((error) => {
        if (active) onError(model.id, model.name, error?.message);
      });

    const loading = !model.builtObject && !model.primitive && !model.light && !model.curve && !model.text && !model.textOptions;
    if (loading) {
      loadModel(model.url, model.ext)
        .then((loaded) => {
          if (!active) return;
          // SkeletonUtils keeps skinned meshes bound to their bones, which is
          // also what makes animated clips work on the copy.
          const placed = normalizeModel(cloneSkeleton(loaded.scene));
          if (loaded.animations?.length) {
            placed.userData = {
              ...placed.userData,
              studioAnimations: loaded.animations,
              studioMixer: new THREE.AnimationMixer(placed),
            };
          }
          placed.position.add(offset);
          setObject(placed);
        })
        .catch((error) => {
          if (active) onError(model.id, model.name, error?.message);
        });
    }

    return () => {
      active = false;
    };
    // Only the source and kind of object define what has to be built; renaming
    // or toggling visibility must not rebuild (and reset) the object.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    model.url,
    model.ext,
    model.primitive,
    model.light,
    model.curve,
    model.text,
    model.textOptions,
    model.builtObject,
    model.id,
    onError,
  ]);

  useEffect(() => {
    if (!object) return undefined;
    object.name = model.name;
    object.userData = { ...object.userData, studioModelId: model.id };
    // Meshes added to the scene take part in the shadow pass; internal helper
    // parts (lamp markers, light targets) never cast or receive.
    object.traverse((node) => {
      if (!node.isMesh || node.userData?.studioHelper) return;
      // A flat floor receives only (marked by createPrimitive): a
      // zero-thickness, double-sided plane lands in the shadow map at exactly
      // the depth the shading pass compares against, so it shadows itself and
      // the whole floor reads as unlit.
      node.castShadow = !node.userData?.studioNoCast;
      node.receiveShadow = true;
      // Alpha-blended surfaces (a glTF BLEND wallpaper, glass, decals) are
      // drawn after the opaque pass without writing depth by default. The
      // ground grid is drawn last and depth-tested, so without a depth entry
      // those surfaces get grid lines painted across them. Writing depth makes
      // the grid hide behind them, while lines truly in front of them (camera
      // below the floor) still draw over.
      const materials = Array.isArray(node.material) ? node.material : [node.material];
      materials.forEach((material) => {
        if (material?.transparent) material.depthWrite = true;
      });
    });
    onReady(model.id, object);
    return () => onDetach(model.id);
  }, [object, model.id, model.name, onReady, onDetach]);

  if (!object) return null;

  return (
    <primitive
      object={object}
      onClick={(event) => {
        const previous = firstClick.current;
        firstClick.current = null;
        // Raycasting still hits invisible meshes, so walk up the parents and
        // ignore clicks on anything the user has hidden.
        for (let node = event.object; node; node = node.parent) {
          if (!node.visible) return;
        }
        // Selection only happens on a click; dragging the camera across a mesh
        // (or releasing over one) must not change the selection.
        if (consumePointerDrag()) return;
        event.stopPropagation();
        const click = event.nativeEvent || event;
        if (!click.shiftKey && click.detail > 0 &&
            (click.detail === 1 || previous?.hit !== event.object)) {
          // Remember the selection before the first click selects the root.
          firstClick.current = { parent: selectedParent, hit: event.object };
        }
        if (click.detail > 1 && !click.shiftKey && selectedParent === object &&
            previous?.parent && previous.hit === event.object) {
          let hit = event.object;
          let insideParent = false;
          for (let node = event.object; node; node = node.parent) {
            if (node.userData?.studioHelper) hit = node.parent;
            if (node === previous.parent) insideParent = true;
            if (node === object) break;
          }
          // Siblings share an immediate scene-tree parent. Exclude the model
          // root: different inserted models can share the canvas scene parent.
          const isSibling = hit && hit !== object && hit.parent === previous.parent.parent;
          if ((insideParent || isSibling) && hit && hit !== previous.parent) {
            onSelect(hit, click);
            return;
          }
        }
        onSelect(object, click);
      }}
    />
  );
}

ModelInstance.propTypes = {
  selectedParent: PropTypes.object,
  model: PropTypes.shape({
    id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    url: PropTypes.string,
    ext: PropTypes.string,
    primitive: PropTypes.string,
    light: PropTypes.string,
    curve: PropTypes.string,
    text: PropTypes.string,
    textOptions: PropTypes.object,
    params: PropTypes.object,
    builtObject: PropTypes.object,
  }).isRequired,
  position: PropTypes.arrayOf(PropTypes.number).isRequired,
  onReady: PropTypes.func.isRequired,
  onDetach: PropTypes.func.isRequired,
  onSelect: PropTypes.func.isRequired,
  onError: PropTypes.func.isRequired,
};
