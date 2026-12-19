import { setObjectOrigin } from "./setObjectOrigin";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";
import * as THREE from "three";
import { Layers3, Library, SlidersHorizontal, UploadCloud, X } from "lucide-react";
import ViewerBrand from "../renderer/Studio/shell/ViewerBrand";
import ViewerToolbar from "../renderer/Studio/shell/ViewerToolbar";
import LoadingOverlay from "../renderer/Studio/shell/LoadingOverlay";
import useMediaQuery from "../renderer/Studio/shell/useMediaQuery";
import StudioCanvas from "./StudioCanvas";
import ModelSidebar from "./ModelSidebar";
import CursorMenu from "./CursorMenu";
import TransformBar from "./TransformBar";
import ExportMenu from "./ExportMenu";
import SpinControl from "./SpinControl";
import SelectionPanel from "./SelectionPanel";
import MultiSelectionPanel from "./MultiSelectionPanel";
import PrimitiveDialog from "./PrimitiveDialog";
import SceneContextMenu from "./SceneContextMenu";
import STUDIO_LIBRARY from "./library";
import {
  PRIMITIVES,
  createPrimitive,
  defaultPrimitiveParams,
  normalizeParams,
} from "./primitives";
import { MATERIALS } from "./ai/sceneSpec";
import { LIGHTS } from "./lights";
import { CURVES, normalizeCurveParams } from "./curves";
import { cloneSceneObject, cloneSceneObjects, groupCopies } from "./clipboard";
import { addSpinGroups, hasSpinMotion } from "./spinAnimation";
import { addSwingGroups, hasSwingMotion } from "./swingAnimation";
import { hasPulseMotion } from "./pulseAnimation";
import { hasMoveMotion } from "./motionAnimation";
import { SceneCommandContext, createSceneController } from "./sceneCommands";
import {
  BOOLEAN_LABELS,
  booleanMeshes,
  collectMeshes,
  dropToGround,
  duplicateObject,
  extrudeGeometry,
} from "./meshEdit";
import {
  MODEL_ACCEPT,
  MODEL_LABEL,
  formatOf,
  isSupportedModel,
  releaseModel,
} from "./loadModel";
import "../renderer/Studio/studio.css";
import "./studio-page.css";

let uid = 0;
const nextId = () => {
  if (globalThis.crypto?.randomUUID) return crypto.randomUUID();
  uid += 1;
  return `model-${Date.now()}-${uid}`;
};

const roundPoint = (value) => Math.round(value * 100) / 100;

/** Model id of the inserted object a node belongs to, if any. */
function modelIdOf(node) {
  for (let current = node; current; current = current.parent) {
    if (current.userData?.studioModelId) return current.userData.studioModelId;
  }
  return null;
}

const isDescendant = (parent, node) => {
  for (let current = node?.parent; current; current = current.parent) {
    if (current === parent) return true;
  }
  return false;
};

/**
 * Blank-canvas studio: insert models (glTF, FBX, OBJ, STL, PLY, SVG) onto a
 * grid, position them at the 3D cursor, transform the selection with the
 * viewport gizmo, inspect them, then capture the viewport.
 */
export default function StudioPage({ onExit }) {
  const compact = useMediaQuery("(max-width: 760px)");
  const [vibration, setVibration] = useState(() => {
    try {
      return localStorage.getItem("studio.vibration") !== "off";
    } catch {
      return true;
    }
  });
  const pulse = useCallback((duration) => {
    if (vibration) navigator.vibrate?.(duration);
  }, [vibration]);

  const [models, setModels] = useState([]);
  const [sceneRoot, setSceneRoot] = useState(null);
  const [selection, setSelection] = useState([]);
  const [brightness, setBrightness] = useState(2);
  const [brightnessMax, setBrightnessMax] = useState(10);
  const [fitKey, setFitKey] = useState(0);
  const [cameraView, setCameraView] = useState({ dir: "iso", n: 0 });
  const [cursor, setCursor] = useState([0, 0, 0]);
  const [cursorHold, setCursorHold] = useState(false);
  const [transformMode, setTransformMode] = useState("translate");
  const [motionPlaying, setMotionPlaying] = useState(false);
  const [view, setView] = useState({
    grid: true,
    isolate: false,
    wireframe: false,
    autoRotate: false,
    cursor: true,
    helpers: true,
  });

  const [sceneOpen, setSceneOpen] = useState(!compact);
  const [inspectorOpen, setInspectorOpen] = useState(!compact);
  const [dragging, setDragging] = useState(false);
  const [notice, setNotice] = useState("");
  const [emptyDismissed, setEmptyDismissed] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [primitiveItem, setPrimitiveItem] = useState(null);
  const [contextMenu, setContextMenu] = useState(null);
  const [clipboardCount, setClipboardCount] = useState(0);

  const clipboard = useRef([]);
  const pendingSelect = useRef(null);
  const dragDepth = useRef(0);
  const uploadedUrls = useRef(new Set());
  const fileInputRef = useRef(null);
  const topbarRef = useRef(null);
  const cursorRef = useRef(cursor);
  const cursorApi = useRef(null);
  const focusApi = useRef(null);
  const selectionRef = useRef(selection);
  const motionPlayingRef = useRef(false);
  const keyActions = useRef({});
  const [topbarHeight, setTopbarHeight] = useState(64);

  const selected = selection[0] || null;
  const readyKey = models.map((model) => (model.object ? "1" : "0")).join("");
  const sceneObjects = useMemo(
    () => models.map((model) => model.object).filter(Boolean),
    [models]
  );
  const spinAvailable = useMemo(() => hasSpinMotion(sceneObjects), [sceneObjects]);
  const swingAvailable = useMemo(() => hasSwingMotion(sceneObjects), [sceneObjects]);
  const pulseAvailable = useMemo(() => hasPulseMotion(sceneObjects), [sceneObjects]);
  const moveAvailable = useMemo(() => hasMoveMotion(sceneObjects), [sceneObjects]);
  const motionAvailable =
    spinAvailable || swingAvailable || pulseAvailable || moveAvailable;

  useEffect(() => {
    if (!motionAvailable) {
      motionPlayingRef.current = false;
      setMotionPlaying(false);
    }
  }, [motionAvailable]);

  const toggleMotion = useCallback(() => {
    setMotionPlaying((current) => {
      const next = !current;
      motionPlayingRef.current = next;
      return next;
    });
  }, []);

  // Editing a loop pauses playback so the keys and the object do not fight.
  const handleMotionChange = useCallback(() => {
    motionPlayingRef.current = false;
    setMotionPlaying(false);
    setModels((prev) => prev.map((model) => ({ ...model })));
  }, []);

  useEffect(() => {
    cursorRef.current = cursor;
  }, [cursor]);

  useEffect(() => {
    selectionRef.current = selection;
  }, [selection]);

  useEffect(() => {
    setSceneOpen(!compact);
    setInspectorOpen(!compact);
  }, [compact]);

  useEffect(() => {
    if (!selection.length) return;
    setInspectorOpen(true);
    if (compact) setSceneOpen(false);
    // Only the arrival of a selection should open the dock, not every edit.
  }, [selection.length, compact]);

  useEffect(() => {
    const node = topbarRef.current;
    if (!node || typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(() => {
      setTopbarHeight(node.getBoundingClientRect().height + 22);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(""), 3600);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    models.forEach((model) => {
      model.object?.traverse?.((node) => {
        if (!node.isMesh) return;
        const materials = Array.isArray(node.material) ? node.material : [node.material];
        materials.forEach((material) => {
          if (material && "wireframe" in material) material.wireframe = view.wireframe;
        });
      });
    });
  }, [models, view.wireframe]);

  const urls = uploadedUrls.current;
  useEffect(
    () => () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    },
    [urls]
  );

  const placeCursor = useCallback((position) => {
    setCursor(position);
    pulse(18);
  }, [pulse]);
  const handleCursorHold = useCallback((holding) => setCursorHold(holding), []);

  // Shift-click extends the selection with a secondary object; a plain click
  // replaces it and clicking empty space clears it.
  const handleSelect = useCallback((object, event) => {
    if (object) pulse(10);
    setSelection((prev) => {
      if (!object) return event?.shiftKey ? prev : [];
      if (event?.shiftKey) {
        if (prev.includes(object)) return prev.filter((item) => item !== object);
        return [...prev, object];
      }
      return [object];
    });
  }, [pulse]);

  const addModels = useCallback((entries) => {
    if (!entries.length) return;
    pulse(20);
    const point = cursorRef.current;
    const added = entries.map((entry) => ({
      ...entry,
      id: nextId(),
      // Every object lands exactly where the 3D cursor is, like Blender's
      // Add menu, until the cursor is moved somewhere else.
      position: [...point],
      object: null,
      visible: true,
    }));
    setModels((prev) => [...prev, ...added]);
    // The new object is selected as soon as it has finished building, so it
    // can be transformed or edited straight away.
    pendingSelect.current = added[added.length - 1].id;
    setFitKey((value) => value + 1);
    setNotice("");
  }, [pulse]);

  // Adds an already-built object (group, duplicate, boolean result) as a new
  // scene entry without any loading or normalising.
  const addBuiltObject = useCallback((object, name) => {
    const id = nextId();
    object.userData = { ...object.userData, studioModelId: id };
    setModels((prev) => [
      ...prev,
      {
        id,
        name: name || object.name || "Object",
        builtObject: object,
        position: [0, 0, 0],
        object: null,
        visible: true,
        format: "Mesh",
        source: "primitive",
      },
    ]);
    // Built objects exist immediately, so they can be selected right here.
    pendingSelect.current = null;
    setSelection([object]);
    return object;
  }, []);

  const addFiles = useCallback(
    (files) => {
      if (!files?.length) return;
      const accepted = files.filter((file) => isSupportedModel(file.name));
      const entries = accepted.map((file) => {
        const url = URL.createObjectURL(file);
        uploadedUrls.current.add(url);
        const ext = formatOf(file.name);
        return {
          name: file.name.replace(/\.[^.]+$/, ""),
          url,
          ext,
          format: ext.toUpperCase(),
          source: "upload",
        };
      });
      if (entries.length) addModels(entries);
      if (accepted.length !== files.length) {
        setNotice(`Unsupported file format. Add ${MODEL_LABEL} models.`);
      }
    },
    [addModels]
  );

  const insertLibrary = useCallback(
    (item) => {
      addModels([
        {
          name: item.name,
          url: item.url,
          ext: item.ext || item.format.toLowerCase(),
          format: item.format,
          source: "library",
        },
      ]);
    },
    [addModels]
  );

  const insertPrimitive = useCallback(
    (item, params) => {
      addModels([
        {
          name: item.label,
          primitive: item.key,
          params,
          format: "Mesh",
          source: "primitive",
        },
      ]);
    },
    [addModels]
  );

  const requestPrimitive = useCallback((item) => setPrimitiveItem(item), []);

  const insertLight = useCallback(
    (item) => {
      addModels([
        {
          name: `${item.label} light`,
          light: item.key,
          format: "Light",
          source: "primitive",
        },
      ]);
    },
    [addModels]
  );

  const insertCurve = useCallback(
    (item, params) => {
      addModels([
        {
          name: `${item.label} curve`,
          curve: item.key,
          params,
          format: "Curve",
          source: "primitive",
        },
      ]);
    },
    [addModels]
  );

  const insertText = useCallback(
    (value) => {
      addModels([
        {
          name: value,
          textOptions: { value },
          format: "Text",
          source: "primitive",
        },
      ]);
    },
    [addModels]
  );

  const handleReady = useCallback((id, group) => {
    setModels((prev) =>
      prev.map((model) =>
        model.id === id ? { ...model, object: group, visible: group.visible } : model
      )
    );
    // Auto-select the object that was just added (model, mesh, lamp, text or
    // curve) once it exists, so editing can start without a second click.
    if (pendingSelect.current === id) {
      pendingSelect.current = null;
      setSelection([group]);
    }
  }, []);

  const handleDetach = useCallback((id) => {
    setModels((prev) => {
      if (!prev.some((model) => model.id === id && model.object)) return prev;
      return prev.map((model) => (model.id === id ? { ...model, object: null } : model));
    });
  }, []);

  const handleError = useCallback((id, name, message) => {
    setModels((prev) =>
      prev.map((model) =>
        model.id === id ? { ...model, failed: true, object: null } : model
      )
    );
    setNotice(`Could not load “${name}”${message ? ` — ${message}` : ""}.`);
  }, []);

  // Renames the selected object; model roots rename the inserted model itself so
  // the scene tree, inspector and export names all follow along.
  const renameSelection = useCallback(
    (value) => {
      const next = String(value || "").trim();
      if (!next || !selected) return;
      let owner = null;
      for (let node = selected; node; node = node.parent) {
        if (node.userData?.studioModelId) {
          owner = node;
          break;
        }
      }
      if (owner === selected) {
        selected.name = next;
        setModels((prev) =>
          prev.map((model) =>
            model.id === owner.userData.studioModelId ? { ...model, name: next } : model
          )
        );
      } else {
        selected.name = next;
        setModels((prev) =>
          prev.map((model) =>
            model.id === owner?.userData?.studioModelId ? { ...model } : model
          )
        );
      }
      setNotice(`Renamed to “${next}”`);
    },
    [selected]
  );

  // Clicking through a hidden object in the viewport must not select it, and
  // hiding any selected object drops it so the gizmo cannot move something
  // invisible.
  useEffect(() => {
    if (!selection.length) return;
    const visible = selection.filter((object) => {
      for (let node = object; node; node = node.parent) {
        if (node.visible === false) return false;
      }
      return true;
    });
    if (visible.length !== selection.length) setSelection(visible);
  }, [models, selection]);

  // One visibility switch for both the scene tree and the inspector, so an
  // object hidden in one place immediately reads as hidden in the other.
  const toggleVisibility = useCallback((node) => {
    if (!node) return;
    // Mutating before the state update keeps the toggle StrictMode-safe: the
    // updater below only mirrors the new value into the model list.
    node.visible = !node.visible;
    const id = node.userData?.studioModelId;
    setModels((prev) =>
      prev.map((model) =>
        model.id === id ? { ...model, visible: node.visible } : { ...model }
      )
    );
    setSelection((current) =>
      current.filter((object) => {
        for (let item = object; item; item = item.parent) {
          if (item.visible === false) return false;
        }
        return true;
      })
    );
  }, []);

  const removeModel = useCallback((id) => {
    setModels((prev) => {
      const target = prev.find((model) => model.id === id);
      if (!target) return prev;
      if (target.source === "upload") {
        uploadedUrls.current.delete(target.url);
        releaseModel(target.url, target.ext);
        window.setTimeout(() => URL.revokeObjectURL(target.url), 0);
      }
      return prev.filter((model) => model.id !== id);
    });
    setSelection((current) =>
      current.filter((object) => modelIdOf(object) !== id)
    );
  }, []);

  // Removes the selected node (or its whole inserted model when a model root is
  // selected) from the scene. Delete/Backspace and the inspector's Delete
  // button both use this, for one or many objects.
  const removeSelection = useCallback(() => {
    const targets = selectionRef.current.filter(Boolean);
    if (!targets.length) return;
    targets.forEach((target) => {
      if (target === sceneRoot || !target.parent) return;
      if (target.userData?.studioModelId) {
        removeModel(target.userData.studioModelId);
        return;
      }
      const parent = target.parent;
      parent.remove(target);
      // Drop the whole inserted model once its last mesh is gone, so the scene
      // tree does not keep an empty group behind.
      const rootOwnerId = modelIdOf(parent);
      if (rootOwnerId) {
        let hasMesh = false;
        const ownerModel = models.find((model) => model.id === rootOwnerId);
        ownerModel?.object?.traverse?.((node) => {
          if (node.isMesh && !node.userData?.studioHelper) hasMesh = true;
        });
        if (!hasMesh) removeModel(rootOwnerId);
      }
    });
    setSelection([]);
    setNotice(targets.length > 1 ? `Removed ${targets.length} objects` : `Removed ${targets[0].name || targets[0].type}`);
  }, [sceneRoot, removeModel, models]);

  const duplicateSelection = useCallback(() => {
    const objects = selectionRef.current.filter(Boolean);
    if (!objects.length) return;
    const clones = objects.map((object) => {
      const clone = duplicateObject(object);
      clone.position.x += 0.4;
      clone.position.z += 0.4;
      if (clone.userData?.studioMove) {
        const { from, to, duration } = clone.userData.studioMove;
        clone.userData.studioMove = {
          from: [from[0] + 0.4, from[1], from[2] + 0.4],
          to: [to[0] + 0.4, to[1], to[2] + 0.4],
          duration,
        };
      }
      return addBuiltObject(clone, clone.name);
    });
    setSelection(clones);
    setNotice(`Duplicated ${clones.length} object${clones.length > 1 ? "s" : ""}`);
  }, [addBuiltObject]);

  const hideSelection = useCallback(() => {
    const objects = selectionRef.current.filter(Boolean);
    if (!objects.length) return;
    objects.forEach((object) => {
      object.visible = false;
    });
    setSelection([]);
    setModels((prev) => prev.map((model) => ({ ...model })));
    setNotice(`Hid ${objects.length} object${objects.length > 1 ? "s" : ""}`);
  }, []);

  // Copies the selection into the studio clipboard with every property intact
  // (geometry, materials, textures, primitive/curve/text settings, transforms).
  const copySelection = useCallback(() => {
    const objects = selectionRef.current.filter(Boolean);
    if (!objects.length) {
      setNotice("Select an object to copy.");
      return;
    }
    const copies = cloneSceneObjects(objects);
    if (!copies.length) return;
    clipboard.current = copies;
    setClipboardCount(copies.length);
    setNotice(`Copied ${copies.length} object${copies.length > 1 ? "s" : ""}`);
  }, []);

  // Pasting clones the clipboard again, so one copy can be pasted many times.
  // The copy keeps the original transform and is selected, ready to move.
  const pasteClipboard = useCallback(() => {
    const templates = clipboard.current;
    if (!templates.length) {
      setNotice("Clipboard is empty — copy an object first.");
      return;
    }
    const copies = templates.map(cloneSceneObject).filter(Boolean);
    if (!copies.length) return;
    const object = groupCopies(copies);
    addBuiltObject(object, object.name);
    setNotice(
      `Pasted ${copies.length} object${copies.length > 1 ? "s" : ""} with the same properties`
    );
  }, [addBuiltObject]);

  const extrudeSelection = useCallback(() => {
    const objects = selectionRef.current;
    if (!objects.length) return;
    objects.forEach((object) => collectMeshes(object).forEach((mesh) => extrudeGeometry(mesh, 0.08)));
    setSelection((current) => [...current]);
    setNotice("Extruded the selected mesh");
  }, []);

  const groupSelection = useCallback(() => {
    const objects = selectionRef.current.filter(Boolean);
    if (objects.length < 2) {
      setNotice("Select at least two objects to group.");
      return;
    }
    const roots = objects.filter(
      (object) => !objects.some((other) => other !== object && isDescendant(other, object))
    );
    // Collect the owning models before attaching anything: attach() re-parents
    // the objects, which would hide the model id used to find them.
    const consumed = new Set(roots.map(modelIdOf).filter(Boolean));
    const group = new THREE.Group();
    group.name = "Group";
    roots.forEach((object) => group.attach(object));
    setModels((prev) => prev.filter((model) => !consumed.has(model.id)));
    addBuiltObject(group, "Group");
    setSelection([group]);
    setNotice(`Grouped ${roots.length} objects`);
  }, [addBuiltObject]);

  const ungroupSelection = useCallback(() => {
    const group = selectionRef.current[0];
    if (!group?.isGroup || !group.children.length) {
      setNotice("Select a group to ungroup.");
      return;
    }
    group.updateMatrixWorld(true);
    const children = group.children.filter((child) => !child.userData?.studioHelper);
    const detached = children.map((child) => {
      const position = new THREE.Vector3();
      const quaternion = new THREE.Quaternion();
      const scale = new THREE.Vector3();
      child.matrixWorld.decompose(position, quaternion, scale);
      group.remove(child);
      child.position.copy(position);
      child.quaternion.copy(quaternion);
      child.scale.copy(scale);
      child.updateMatrixWorld(true);
      return child;
    });
    const groupId = modelIdOf(group);
    if (groupId) setModels((prev) => prev.filter((model) => model.id !== groupId));
    detached.forEach((child) => addBuiltObject(child, child.name || "Object"));
    setSelection(detached);
    setNotice(`Split into ${detached.length} objects`);
  }, [addBuiltObject]);

  const booleanSelection = useCallback(
    (operation) => {
      const meshes = [];
      selectionRef.current.forEach((object) => {
        meshes.push(...collectMeshes(object));
      });
      if (meshes.length < 2) {
        setNotice("Boolean needs at least two meshes.");
        return;
      }
      let result = null;
      try {
        result = booleanMeshes(meshes, operation);
      } catch (error) {
        setNotice(`Boolean failed${error?.message ? ` — ${error.message}` : ""}.`);
        return;
      }
      if (!result) {
        setNotice("The boolean produced no geometry.");
        return;
      }
      const consumed = new Set();
      meshes.forEach((mesh) => {
        const id = modelIdOf(mesh);
        if (id) consumed.add(id);
      });
      setModels((prev) => prev.filter((model) => !consumed.has(model.id)));
      result.name = BOOLEAN_LABELS[operation];
      addBuiltObject(result, BOOLEAN_LABELS[operation]);
      setSelection([result]);
      setNotice(`${BOOLEAN_LABELS[operation]} applied`);
    },
    [addBuiltObject]
  );

  const moveToCursor = useCallback(() => {
    const objects = selectionRef.current.filter(Boolean);
    if (!objects.length) return;
    const target = new THREE.Vector3(...cursorRef.current);
    const offset = target.clone().sub(objects[0].position);
    objects.forEach((object) => object.position.add(offset));
    setSelection((current) => [...current]);
    setNotice("Moved the selection to the 3D cursor");
  }, []);

  const alignSelection = useCallback(() => {
    const objects = selectionRef.current.filter(Boolean);
    if (objects.length < 2) return;
    const primary = objects[0];
    objects.slice(1).forEach((object) => {
      object.position.x = primary.position.x;
      object.position.z = primary.position.z;
    });
    setSelection((current) => [...current]);
    setNotice("Aligned the selection");
  }, []);

  const dropSelection = useCallback(() => {
    selectionRef.current.forEach((object) => dropToGround(object));
    setSelection((current) => [...current]);
    setNotice("Dropped the selection onto the grid");
  }, []);

  const resetSelectionTransform = useCallback(() => {
    selectionRef.current.forEach((object) => {
      object.rotation.set(0, 0, 0);
      object.scale.set(1, 1, 1);
    });
    setSelection((current) => [...current]);
    setNotice("Reset rotation and scale");
  }, []);

  const removeFromSelection = useCallback((object) => {
    setSelection((current) => current.filter((item) => item !== object));
  }, []);

  const setIsolate = useCallback((value) => {
    setView((current) => ({
      ...current,
      isolate: typeof value === "boolean" ? value : !current.isolate,
    }));
  }, []);

  const focusSelection = useCallback(() => {
    const target = selectionRef.current[0];
    if (!target) {
      setNotice("Select an object to frame.");
      return;
    }
    focusApi.current?.focus(target);
  }, []);

  // Opens the Windows 11 style context menu where the viewport was right
  // clicked, selecting the object under the pointer first.
  const setOrigin = (placement) => {
    if (!setObjectOrigin(selected, placement, cursor)) return;
    setSelection([selected]);
    setNotice("Origin set to " + placement.toLowerCase());
  };

  const openContextMenu = useCallback(({ x, y, point, object }) => {
    if (object) {
      let root = object;
      for (let node = object; node; node = node.parent) {
        if (node.userData?.studioModelId) {
          root = node;
          break;
        }
      }
      setSelection([root]);
    }
    setContextMenu({
      x,
      y,
      point: Array.isArray(point) ? point.map(roundPoint) : null,
    });
  }, []);

  /** Finds a scene node by its uuid across every inserted object. */
  const findNode = useCallback(
    (uuid) => {
      for (const model of models) {
        let found = null;
        model.object?.traverse?.((node) => {
          if (!found && node.uuid === uuid) found = node;
        });
        if (found) return found;
      }
      return null;
    },
    [models]
  );

  // Right-clicking anywhere in the studio (docks, toolbar, empty overlay) opens
  // the app's own menu instead of the browser's. The viewport already handles
  // its own right click so the picked 3D point is kept.
  const handleStudioContextMenu = useCallback(
    (event) => {
      const target = event.target;
      if (target.closest?.("canvas")) return;
      if (target.closest?.(".studio-dialog-veil")) return;
      event.preventDefault();

      // Right-clicking a scene-tree row selects its object, like the viewport.
      const row = target.closest?.(".tree-row[data-node-id]");
      const node = row ? findNode(row.getAttribute("data-node-id")) : null;
      if (node) {
        let root = node;
        for (let current = node; current; current = current.parent) {
          if (current.userData?.studioModelId) {
            root = current;
            break;
          }
        }
        setSelection([root]);
      }

      setContextMenu({ x: event.clientX, y: event.clientY, point: null });
    },
    [findNode]
  );

  useEffect(() => {
    keyActions.current = {
      delete: removeSelection,
      duplicate: duplicateSelection,
      hide: hideSelection,
      extrude: extrudeSelection,
      boolean: () => booleanSelection("union"),
      copy: copySelection,
      paste: pasteClipboard,
      isolate: () => setIsolate(undefined),
      focus: focusSelection,
      toggleGrid: () => setView((current) => ({ ...current, grid: !current.grid })),
      toggleHelpers: () => setView((current) => ({ ...current, helpers: !current.helpers })),
      toggleWireframe: () =>
        setView((current) => ({ ...current, wireframe: !current.wireframe })),
      toggleAutoRotate: () =>
        setView((current) => ({ ...current, autoRotate: !current.autoRotate })),
      toggleCursor: () => setView((current) => ({ ...current, cursor: !current.cursor })),
      addCube: () => insertPrimitive(PRIMITIVES[0], defaultPrimitiveParams(PRIMITIVES[0].key)),
    };
  }, [
    removeSelection,
    duplicateSelection,
    hideSelection,
    extrudeSelection,
    booleanSelection,
    copySelection,
    pasteClipboard,
    setIsolate,
    focusSelection,
    insertPrimitive,
  ]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.repeat || event.defaultPrevented) return;
      const target = event.target;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      // Ctrl/⌘ + Alt shortcuts: the object clipboard, visibility, framing and
      // the view switches that also appear in the context menu.
      if ((event.ctrlKey || event.metaKey) && event.altKey) {
        const action = {
          c: "copy",
          v: "paste",
          d: "duplicate",
          h: "hide",
          i: "isolate",
          f: "focus",
          x: "delete",
          g: "toggleGrid",
          k: "toggleHelpers",
          w: "toggleWireframe",
          t: "toggleAutoRotate",
          b: "toggleCursor",
          a: "addCube",
          r: "resetView",
        }[event.key.toLowerCase()];
        if (action === "resetView") {
          event.preventDefault();
          resetScene();
        } else if (action) {
          event.preventDefault();
          keyActions.current[action]?.();
        }
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      const key = event.key.toLowerCase();
      if (key === "q") setTransformMode("select");
      else if (key === "g") setTransformMode("translate");
      else if (key === "r") setTransformMode("rotate");
      else if (key === "s") setTransformMode("scale");
      else if (key === "escape") setSelection([]);
      else if (key === "d") {
        event.preventDefault();
        keyActions.current.duplicate?.();
      } else if (key === "e") {
        event.preventDefault();
        keyActions.current.extrude?.();
      } else if (key === "h") {
        event.preventDefault();
        keyActions.current.hide?.();
      } else if (key === "b") {
        event.preventDefault();
        keyActions.current.boolean?.();
      } else if (key === "f") {
        if (selectionRef.current[0]) focusApi.current?.focus(selectionRef.current[0]);
      } else if (key === "i") {
        setView((current) => ({ ...current, isolate: !current.isolate }));
      } else if (key === "delete" || key === "backspace" || key === "x") {
        event.preventDefault();
        keyActions.current.delete?.();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const toggleView = (key) => {
    if (key === "vibration") {
      const enabled = !vibration;
      setVibration(enabled);
      navigator.vibrate?.(enabled ? 12 : 0);
      try {
        localStorage.setItem("studio.vibration", enabled ? "on" : "off");
      } catch {
        // Keep the preference for this session when storage is unavailable.
      }
      return;
    }
    setView((current) => ({ ...current, [key]: !current[key] }));
  };

  // On small screens both docks are bottom sheets, so only one may be open.
  const toggleScene = () => {
    const next = !sceneOpen;
    setSceneOpen(next);
    if (next && compact) setInspectorOpen(false);
  };

  const toggleInspector = () => {
    const next = !inspectorOpen;
    setInspectorOpen(next);
    if (next && compact) setSceneOpen(false);
  };

  const resetScene = () => {
    setSelection([]);
    setView((current) => ({ ...current, isolate: false }));
    setCameraView((current) => ({ dir: "iso", n: current.n + 1 }));
    setFitKey((value) => value + 1);
  };

  const resetCursor = useCallback(() => setCursor([0, 0, 0]), []);

  const cursorToSelection = useCallback(() => {
    if (!selected) return;
    selected.updateWorldMatrix?.(true, false);
    const { elements } = selected.matrixWorld;
    setCursor([
      roundPoint(elements[12]),
      roundPoint(elements[13]),
      roundPoint(elements[14]),
    ]);
  }, [selected]);

  const cursorToView = useCallback(() => {
    const center = cursorApi.current?.center?.();
    if (!center) return;
    setCursor(center.map(roundPoint));
  }, []);

  const openPicker = () => fileInputRef.current?.click();

  const handleCurveChange = useCallback(() => {
    // Handles mutate the curve in place; this re-render keeps the inspector
    // sliders and the handle positions in step with the new geometry.
    setModels((prev) => prev.map((model) => ({ ...model })));
  }, []);

  // Moves the 3D cursor to an explicit position before an insertion, so
  // commands (and the upcoming chat panel) can place objects precisely.
  const placeForAdd = (position) => {
    if (!Array.isArray(position) || position.length !== 3) return;
    const point = position.map((value) => roundPoint(Number(value) || 0));
    cursorRef.current = point;
    setCursor(point);
  };

  // ---------------------------------------------------------------------
  // Scene command controller — the single entry point a chat / LLM panel can
  // use to build and edit the scene with structured commands. Handlers are
  // refreshed every render so they always close over the current scene.
  // ---------------------------------------------------------------------
  const commandHandlers = useRef({});
  Object.assign(commandHandlers.current, {
    addMesh: ({ key, params, position }) => {
      const item = PRIMITIVES.find((entry) => entry.key === key) || PRIMITIVES[0];
      placeForAdd(position);
      insertPrimitive(
        item,
        params ? normalizeParams(item.key, params) : defaultPrimitiveParams(item.key)
      );
      return `Added ${item.label}`;
    },
    addLight: ({ key, position }) => {
      const item = LIGHTS.find((entry) => entry.key === key) || LIGHTS[0];
      placeForAdd(position);
      insertLight(item);
      return `Added ${item.label} light`;
    },
    addCurve: ({ key, params, position }) => {
      const item = CURVES.find((entry) => entry.key === key) || CURVES[0];
      placeForAdd(position);
      insertCurve(item, params ? normalizeCurveParams(item.key, params) : undefined);
      return `Added ${item.label} curve`;
    },
    addText: ({ value, position }) => {
      placeForAdd(position);
      insertText(value || "Text");
      return `Added text “${value || "Text"}”`;
    },
    addModel: ({ item, position }) => {
      if (!item) throw new Error("A model library entry is required.");
      placeForAdd(position);
      insertLibrary(item);
      return `Added ${item.name}`;
    },
    // Builds a validated plan (ai/sceneSpec.js) as one group whose children
    // are separate meshes, so each part stays individually editable.
    buildPlan: (plan) => {
      const nodes = Array.isArray(plan?.nodes) ? plan.nodes : [];
      if (!nodes.length) throw new Error("The plan has no meshes.");

      const group = new THREE.Group();
      group.name = plan.name || "AI object";

      const meshes = new Map();
      nodes.forEach((node, index) => {
        const mesh = createPrimitive(node.mesh, node.params);
        mesh.name = node.name || `${node.mesh} ${index + 1}`;
        mesh.position.set(...(node.position || [0, 0, 0]));
        mesh.rotation.set(...(node.rotation || [0, 0, 0]));
        mesh.scale.set(...(node.scale || [1, 1, 1]));
        if (node.color) mesh.material.color.set(node.color);
        const preset = MATERIALS[node.material] || MATERIALS.plastic;
        mesh.material.roughness = preset.roughness;
        mesh.material.metalness = preset.metalness;
        if (preset.transparent) {
          // Glass stays see-through and keeps its depth so the grid and models
          // behind it still sort correctly. It does not cast a solid shadow.
          mesh.material.transparent = true;
          mesh.material.opacity = preset.opacity;
          mesh.material.depthWrite = true;
          mesh.material.side = THREE.DoubleSide;
          mesh.castShadow = false;
          mesh.userData = { ...mesh.userData, studioNoCast: true };
        }
        meshes.set(node.id, mesh);
      });

      nodes.forEach((node) => {
        const mesh = meshes.get(node.id);
        const parent = node.parent ? meshes.get(node.parent) : null;
        (parent || group).add(mesh);
      });

      // Wrap each animated group of parts in its own pivot at the hub point.
      addSpinGroups(group, meshes, plan.animations);
      addSwingGroups(group, meshes, plan.animations);

      // Top-level necks land on the 3D cursor, like every other insertion.
      group.position.set(...cursorRef.current);
      addBuiltObject(group, group.name);
      setNotice(
        `Built ${group.name} — ${nodes.length} mesh${nodes.length === 1 ? "" : "es"}`
      );
      return `Built ${group.name} with ${nodes.length} meshes`;
    },
    selectByName: (names) => {
      const wanted = (Array.isArray(names) ? names : names ? [names] : [])
        .map((name) => String(name).trim().toLowerCase())
        .filter(Boolean);
      if (!wanted.length) {
        setSelection([]);
        return "Cleared the selection";
      }
      const matches = [];
      models.forEach((model) => {
        model.object?.traverse?.((node) => {
          if (!node.visible) return;
          const name = (node.name || node.type || "").toLowerCase();
          if (!wanted.includes(name)) return;
          if (matches.some((found) => isDescendant(found, node))) return;
          matches.push(node);
        });
      });
      setSelection(matches);
      if (!matches.length) throw new Error(`No object named ${wanted.join(", ")}.`);
      return `Selected ${matches.map((object) => object.name).join(", ")}`;
    },
    transformSelection: ({ position, rotation, scale } = {}) => {
      const objects = selectionRef.current.filter(Boolean);
      if (!objects.length) throw new Error("Nothing is selected.");
      objects.forEach((object) => {
        if (Array.isArray(position)) object.position.set(...position);
        if (Array.isArray(rotation)) object.rotation.set(...rotation);
        if (Array.isArray(scale)) object.scale.set(...scale);
        else if (Number.isFinite(Number(scale))) object.scale.setScalar(Number(scale));
      });
      setSelection((current) => [...current]);
      return `Transformed ${objects.length} object${objects.length > 1 ? "s" : ""}`;
    },
    renameSelection: (name) => {
      if (!name) throw new Error("A name is required.");
      renameSelection(name);
      return `Renamed to “${name}”`;
    },
    deleteSelection: () => {
      if (!selectionRef.current.length) throw new Error("Nothing is selected.");
      removeSelection();
      return "Deleted the selection";
    },
    duplicateSelection: () => {
      if (!selectionRef.current.length) throw new Error("Nothing is selected.");
      duplicateSelection();
      return "Duplicated the selection";
    },
    copySelection: () => {
      if (!selectionRef.current.length) throw new Error("Nothing is selected.");
      copySelection();
      return "Copied the selection";
    },
    pasteClipboard: () => {
      if (!clipboard.current.length) throw new Error("The clipboard is empty.");
      pasteClipboard();
      return "Pasted the clipboard";
    },
    hideSelection: () => {
      if (!selectionRef.current.length) throw new Error("Nothing is selected.");
      hideSelection();
      return "Hid the selection";
    },
    showSelection: () => {
      const shown = [];
      models.forEach((model) => {
        model.object?.traverse?.((node) => {
          if (node.userData?.studioHelper) return;
          if (!node.visible) {
            node.visible = true;
            shown.push(node);
          }
        });
      });
      setModels((prev) => prev.map((model) => ({ ...model })));
      return shown.length ? `Showed ${shown.length} hidden objects` : "Nothing was hidden";
    },
    setIsolate: (value) => {
      setIsolate(value);
      return "Toggled isolate mode";
    },
    focusSelection: () => {
      focusSelection();
      return "Framed the selection";
    },
    groupSelection: () => {
      groupSelection();
      return "Grouped the selection";
    },
    ungroupSelection: () => {
      ungroupSelection();
      return "Ungrouped the selection";
    },
    booleanSelection: (operation) => {
      booleanSelection(operation || "union");
      return `Applied ${operation || "union"}`;
    },
    moveToCursor: () => {
      moveToCursor();
      return "Moved the selection to the 3D cursor";
    },
    dropToGround: () => {
      dropSelection();
      return "Dropped the selection onto the grid";
    },
    alignSelection: () => {
      alignSelection();
      return "Aligned the selection";
    },
    cursor: (command = {}) => {
      if (Array.isArray(command.position) && command.position.length === 3) {
        const point = command.position.map((value) => roundPoint(Number(value) || 0));
        cursorRef.current = point;
        setCursor(point);
        return `Moved the 3D cursor to ${point.join(", ")}`;
      }
      if (command.to === "selection") {
        cursorToSelection();
        return "Moved the 3D cursor to the selection";
      }
      if (command.to === "view") {
        cursorToView();
        return "Moved the 3D cursor to the view center";
      }
      cursorRef.current = [0, 0, 0];
      setCursor([0, 0, 0]);
      return "Reset the 3D cursor to the origin";
    },
    view: (command = {}) => {
      const patch = {};
      ["grid", "helpers", "wireframe", "autoRotate", "isolate", "cursor"].forEach((key) => {
        if (typeof command[key] === "boolean") patch[key] = command[key];
      });
      if (Object.keys(patch).length) setView((current) => ({ ...current, ...patch }));
      if (["iso", "front", "top", "right"].includes(command.camera)) {
        setCameraView((current) => ({ dir: command.camera, n: current.n + 1 }));
      }
      if (command.reset) resetScene();
      return "Updated the view";
    },
    animate: (command = {}) => {
      if (!motionAvailable) throw new Error("This scene has no animation.");
      const next =
        typeof command.playing === "boolean" ? command.playing : !motionPlayingRef.current;
      motionPlayingRef.current = next;
      setMotionPlaying(next);
      return next ? "Started the animation" : "Paused the animation";
    },
    describe: () => ({
      objects: models.map((model) => {
        let meshes = 0;
        model.object?.traverse?.((node) => {
          if (node.isMesh && !node.userData?.studioHelper) meshes += 1;
        });
        return {
          id: model.id,
          name: model.name,
          format: model.format,
          visible: model.object ? model.object.visible : model.visible,
          position: model.object
            ? model.object.position.toArray().map(roundPoint)
            : model.position,
          meshes,
        };
      }),
      selection: selectionRef.current.map((object) => object.name || object.type),
      cursor: cursorRef.current,
    }),
  });

  const sceneController = useMemo(
    () => createSceneController(commandHandlers.current),
    []
  );

  const acceptsFiles = (event) =>
    Array.from(event.dataTransfer?.types || []).includes("Files");

  const onDragEnter = (event) => {
    if (!acceptsFiles(event)) return;
    dragDepth.current += 1;
    setDragging(true);
  };

  const onDragOver = (event) => {
    if (!acceptsFiles(event)) return;
    event.preventDefault();
    setDragging(true);
  };

  const onDragLeave = () => {
    dragDepth.current = Math.max(0, dragDepth.current - 1);
    if (dragDepth.current === 0) setDragging(false);
  };

  const onDrop = (event) => {
    event.preventDefault();
    dragDepth.current = 0;
    setDragging(false);
    addFiles(Array.from(event.dataTransfer?.files || []));
  };

  const latestModel = models[models.length - 1];

  return (
    <SceneCommandContext.Provider value={sceneController}>
    <div
      className="studio-shell studio-page"
      style={{ "--studio-top": `${Math.round(topbarHeight)}px` }}
      onDragEnter={onDragEnter}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onContextMenu={handleStudioContextMenu}
    >
      <div className="studio-canvas">
        <StudioCanvas
          models={models}
          sceneRoot={sceneRoot}
          brightness={brightness}
          view={view}
          cursor={cursor}
          cameraView={cameraView}
          fitKey={fitKey}
          readyKey={readyKey}
          selected={selected}
          selection={selection}
          transformMode={transformMode}
          motionPlaying={motionPlaying}
          scenePanelOpen={sceneOpen}
          cursorApi={cursorApi}
          focusApi={focusApi}
          onSelect={handleSelect}
          onReady={handleReady}
          onDetach={handleDetach}
          onError={handleError}
          onScene={setSceneRoot}
          onPlaceCursor={placeCursor}
          onCursorHold={handleCursorHold}
          onContextMenu={openContextMenu}
          onCurveChange={handleCurveChange}
        />
      </div>

      {models.length === 0 && !emptyDismissed && (
        <div className="studio-empty">
          <div className="studio-empty-card">
            <button
              type="button"
              className="studio-empty-close"
              onClick={() => setEmptyDismissed(true)}
              title="Continue with a blank canvas"
              aria-label="Continue with a blank canvas"
            >
              <X size={14} />
            </button>
            <span className="studio-empty-badge">Blank canvas</span>
            <h1>Start your scene</h1>
            <p>
              Drop a 3D model anywhere, pick one from the library, or add a basic
              mesh. New models appear at the 3D cursor.
            </p>
            <div className="studio-empty-actions">
              <button type="button" className="st-btn is-primary" onClick={openPicker}>
                <UploadCloud size={14} /> Upload model
              </button>
              <button
                type="button"
                className={`st-btn is-secondary${pickerOpen ? " is-active" : ""}`}
                aria-expanded={pickerOpen}
                onClick={() => setPickerOpen((value) => !value)}
              >
                <Library size={14} /> Pick from library
              </button>
            </div>
            {pickerOpen && (
              <div className="studio-empty-picker">
                <span className="studio-empty-picker-label">Library</span>
                <div className="studio-empty-picker-row">
                  {STUDIO_LIBRARY.map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => insertLibrary(item)}
                    >
                      {item.name}
                    </button>
                  ))}
                </div>
                <span className="studio-empty-picker-label">Basic meshes</span>
                <div className="studio-empty-picker-row">
                  {PRIMITIVES.map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => requestPrimitive(item)}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <small>{MODEL_LABEL}</small>
          </div>
        </div>
      )}

      <div className="studio-topbar" ref={topbarRef}>
        <div className="studio-topbar-left">
          <ViewerBrand
            title={models.length ? `${models.length} model${models.length > 1 ? "s" : ""}` : "Untitled scene"}
            extension="studio"
            onExit={onExit}
          />
          <div className="studio-panel-toggles" role="group" aria-label="Panels">
            <button
              type="button"
              className={`studio-toggle${sceneOpen ? " is-active" : ""}`}
              aria-pressed={sceneOpen}
              aria-label="Toggle scene and resources"
              title="Toggle scene and resources"
              onClick={toggleScene}
            >
              <Layers3 size={15} />
              <span>Scene</span>
            </button>
            <button
              type="button"
              className={`studio-toggle${inspectorOpen && selection.length ? " is-active" : ""}`}
              aria-pressed={inspectorOpen && Boolean(selection.length)}
              aria-label={selection.length > 1 ? "Toggle multiple selection inspector" : "Toggle selection inspector"}
              title={selection.length > 1 ? "Multiple selection" : "Selection"}
              disabled={!selection.length}
              onClick={toggleInspector}
            >
              <SlidersHorizontal size={15} />
              <span>{selection.length > 1 ? `Inspect (${selection.length})` : "Inspect"}</span>
            </button>
          </div>
        </div>
        <div className="studio-topbar-right">
          <TransformBar mode={transformMode} onChange={setTransformMode} />
          <CursorMenu
            cursor={cursor}
            visible={view.cursor}
            canSnap={Boolean(selected)}
            onReset={resetCursor}
            onToSelection={cursorToSelection}
            onToView={cursorToView}
            onToggleVisible={() => toggleView("cursor")}
          />
          <ViewerToolbar
            meshItems={models.map((model) => model.object).filter(Boolean)}
            brightness={brightness}
            onBrightness={(value) =>
              setBrightness(Math.min(Math.max(0, value), brightnessMax))
            }
            brightnessMax={brightnessMax}
            onBrightnessMax={(value) => {
              const max = Math.min(Math.max(1, Math.round(value)), 1000);
              setBrightnessMax(max);
              setBrightness((current) => Math.min(current, max));
            }}
            onReset={resetScene}
            disable={["random", "camera"]}
            view={{ ...view, vibration }}
            onViewChange={toggleView}
            canIsolate={Boolean(selected)}
            onCameraView={(dir) => setCameraView((current) => ({ dir, n: current.n + 1 }))}
          />
          <ExportMenu
            objects={models.map((model) => model.object).filter(Boolean)}
            name="studio-scene"
            label="Export"
            scope="Scene"
            includeCapture
            onNotice={setNotice}
          />
        </div>
      </div>

      <ModelSidebar
        open={sceneOpen}
        onClose={() => setSceneOpen(false)}
        models={models}
        selected={selected}
        selection={selection}
        onSelect={handleSelect}
        onToggleVisibility={toggleVisibility}
        onInsert={insertLibrary}
        onPrimitive={requestPrimitive}
        onLight={insertLight}
        onCurve={insertCurve}
        onText={insertText}
        onFiles={addFiles}
        onPick={openPicker}
        onTemplate={(template) =>
          sceneController.execute({ type: "build", plan: template.plan })
        }
      />

      {selection.length === 1 && (
        <SelectionPanel
          onSetOrigin={setOrigin}
          open={inspectorOpen}
          object={selected}
          root={sceneRoot}
          focusApi={focusApi}
          onToggleVisibility={toggleVisibility}
          onNotice={setNotice}
          onDelete={removeSelection}
          onRename={renameSelection}
          onUngroup={ungroupSelection}
          onClose={() => setInspectorOpen(false)}
          playing={motionPlaying}
          onToggleMotion={toggleMotion}
          onMotionChange={handleMotionChange}
        />
      )}

      {selection.length > 1 && (
        <MultiSelectionPanel
          open={inspectorOpen}
          objects={selection}
          onClose={() => setInspectorOpen(false)}
          onRemove={removeFromSelection}
          onDelete={removeSelection}
          onGroup={groupSelection}
          onUngroup={ungroupSelection}
          onBoolean={booleanSelection}
          onDuplicate={duplicateSelection}
          onMoveToCursor={moveToCursor}
          onAlign={alignSelection}
          onDropToGround={dropSelection}
          onResetTransform={resetSelectionTransform}
          onNotice={setNotice}
        />
      )}

      {primitiveItem && (
        <PrimitiveDialog
          key={primitiveItem.key}
          item={primitiveItem}
          onCancel={() => setPrimitiveItem(null)}
          onCreate={(params) => {
            insertPrimitive(primitiveItem, params);
            setPrimitiveItem(null);
          }}
        />
      )}

      <LoadingOverlay name={latestModel?.name} />


      <input
        ref={fileInputRef}
        type="file"
        accept={MODEL_ACCEPT}
        multiple
        hidden
        onChange={(event) => {
          addFiles(Array.from(event.target.files || []));
          event.target.value = "";
        }}
      />

      {dragging && (
        <div className="studio-drop-veil">
          <div>
            <UploadCloud size={28} />
            <strong>Drop to add models</strong>
            <small>{MODEL_LABEL}</small>
          </div>
        </div>
      )}

      {cursorHold && (
        <div className="studio-cursor-hold" role="status">
          <i aria-hidden="true" />
          <span>Hold to place the 3D cursor…</span>
        </div>
      )}

      <SceneContextMenu
        onSetOrigin={selection.length === 1 ? setOrigin : undefined}
        open={Boolean(contextMenu)}
        position={contextMenu}
        point={contextMenu?.point || null}
        hasSelection={Boolean(selected)}
        objectVisible={selected?.visible ?? true}
        canPaste={clipboardCount > 0}
        canCursorToSelection={Boolean(selected)}
        view={view}
        cursorVisible={view.cursor}
        onClose={() => setContextMenu(null)}
        onCopy={copySelection}
        onPaste={pasteClipboard}
        onDuplicate={duplicateSelection}
        onDelete={removeSelection}
        onToggleHide={hideSelection}
        onIsolate={() => setIsolate(undefined)}
        onFocus={focusSelection}
        onAddMesh={requestPrimitive}
        onAddLight={insertLight}
        onAddCurve={insertCurve}
        onAddText={() => insertText("Text")}
        onUpload={openPicker}
        onToggleView={(key) => setView((current) => ({ ...current, [key]: !current[key] }))}
        onCamera={(dir) => setCameraView((current) => ({ dir, n: current.n + 1 }))}
        onResetView={resetScene}
        onPlaceCursor={() => {
          if (contextMenu?.point) placeCursor(contextMenu.point.map(roundPoint));
        }}
        onResetCursor={resetCursor}
        onCursorToSelection={cursorToSelection}
        onCursorToView={cursorToView}
        onToggleCursor={() => setView((current) => ({ ...current, cursor: !current.cursor }))}
      />

      {motionAvailable && (
        <SpinControl
          playing={motionPlaying}
          onToggle={toggleMotion}
          hasMove={moveAvailable || swingAvailable || pulseAvailable}
        />
      )}

      {notice && <div className="studio-notice">{notice}</div>}
    </div>
    </SceneCommandContext.Provider>
  );
}

StudioPage.propTypes = {
  onExit: PropTypes.func.isRequired,
};
