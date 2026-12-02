import OriginControl from "./OriginControl";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import {
  Box,
  Check,
  ChevronRight,
  ClipboardPaste,
  Copy,
  CopyPlus,
  Eye,
  EyeOff,
  Focus,
  Grid3x3,
  Layers3,
  Lightbulb,
  Plus,
  Spline,
  Trash2,
  Type,
  UploadCloud,
} from "lucide-react";
import { LuCrosshair, LuMove3D, LuRotate3D, LuScale3D } from "react-icons/lu";
import { PRIMITIVES } from "./primitives";
import { LIGHTS } from "./lights";
import { CURVES } from "./curves";

const CAMERAS = [
  { key: "iso", label: "ISO view" },
  { key: "front", label: "Front view" },
  { key: "top", label: "Top view" },
  { key: "right", label: "Right view" },
];

function Item({
  icon: Icon,
  label,
  shortcut,
  checked,
  disabled,
  danger,
  submenu,
  onClick,
  onHover,
}) {
  return (
    <button
      type="button"
      role="menuitem"
      className={`scm-item${danger ? " is-danger" : ""}${submenu ? " has-submenu" : ""}`}
      disabled={disabled}
      aria-haspopup={submenu ? "menu" : undefined}
      aria-expanded={submenu ? Boolean(submenu.open) : undefined}
      onMouseEnter={onHover}
      onClick={(event) => {
        if (submenu) {
          event.preventDefault();
          submenu.setOpen(!submenu.open);
          return;
        }
        onClick?.();
      }}
    >
      <span className="scm-icon">{Icon ? <Icon size={14} /> : null}</span>
      <span className="scm-label">{label}</span>
      {checked && (
        <span className="scm-check" aria-hidden="true">
          <Check size={12} />
        </span>
      )}
      {shortcut && <kbd className="scm-key">{shortcut}</kbd>}
      {submenu && <ChevronRight className="scm-arrow" size={13} />}
    </button>
  );
}

Item.propTypes = {
  icon: PropTypes.elementType,
  label: PropTypes.string.isRequired,
  shortcut: PropTypes.string,
  checked: PropTypes.bool,
  disabled: PropTypes.bool,
  danger: PropTypes.bool,
  submenu: PropTypes.shape({
    open: PropTypes.bool,
    setOpen: PropTypes.func.isRequired,
  }),
  onClick: PropTypes.func,
  onHover: PropTypes.func,
};

Item.defaultProps = {
  icon: null,
  shortcut: "",
  checked: false,
  disabled: false,
  danger: false,
  submenu: null,
  onClick: null,
  onHover: null,
};

const Group = ({ label }) => <span className="scm-group">{label}</span>;

Group.propTypes = { label: PropTypes.string.isRequired };

const Separator = () => <div className="scm-separator" role="separator" />;

/**
 * Windows 11 style context menu for the studio viewport. Its contents follow
 * the selection: a selected object gets copy / paste / transform-adjacent
 * actions, while empty space only offers paste and the add / view / 3D cursor
 * menus. Every row shows the shortcut that triggers the same action from the
 * keyboard.
 */
export default function SceneContextMenu({
  onSetOrigin,
  open,
  position,
  point,
  hasSelection,
  objectVisible,
  canPaste,
  canCursorToSelection,
  view,
  cursorVisible,
  onClose,
  onCopy,
  onPaste,
  onDuplicate,
  onDelete,
  onToggleHide,
  onIsolate,
  onFocus,
  onAddMesh,
  onAddLight,
  onAddCurve,
  onAddText,
  onUpload,
  onToggleView,
  onCamera,
  onResetView,
  onPlaceCursor,
  onResetCursor,
  onCursorToSelection,
  onCursorToView,
  onToggleCursor,
}) {
  const [submenu, setSubmenu] = useState(null);
  const [placement, setPlacement] = useState({ left: 0, top: 0 });
  const [flyoutOffset, setFlyoutOffset] = useState({ top: -5, left: "calc(100% + 4px)" });
  const menuRef = useRef(null);
  const flyoutRef = useRef(null);

  useEffect(() => {
    if (!open) {
      setSubmenu(null);
      return undefined;
    }
    const onPointerDown = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) onClose();
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        if (submenu) setSubmenu(null);
        else onClose();
      }
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("blur", onClose);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("blur", onClose);
    };
  }, [open, onClose, submenu]);

  // Clamp the menu inside the window. The flyout flip is decided from the same
  // measurement so a submenu never runs off the right edge.
  useLayoutEffect(() => {
    if (!open || !position) return;
    const node = menuRef.current;
    const width = node?.offsetWidth || 250;
    const height = node?.offsetHeight || 320;
    const left = Math.min(position.x, window.innerWidth - width - 10);
    const top = Math.min(position.y, window.innerHeight - height - 10);
    setPlacement({ left: Math.max(8, left), top: Math.max(8, top) });
  }, [open, position]);

  // The submenu is placed against the window, not just against its row, so it
  // slides up near the bottom edge and opens to the left near the right edge
  // exactly like the main menu does.
  useLayoutEffect(() => {
    if (!open || !submenu) return;
    const fly = flyoutRef.current;
    const anchor = fly?.parentElement;
    if (!fly || !anchor) return;
    const margin = 8;
    const gap = 4;
    const rect = anchor.getBoundingClientRect();
    const width = fly.offsetWidth;
    const height = fly.offsetHeight;
    let left = rect.width + gap;
    if (rect.left + left + width > window.innerWidth - margin) {
      left = -width - gap;
      if (rect.left + left < margin) left = margin - rect.left;
    }
    let top = -5;
    if (rect.top + top + height > window.innerHeight - margin) {
      top = window.innerHeight - margin - height - rect.top;
    }
    if (rect.top + top < margin) top = margin - rect.top;
    setFlyoutOffset({ left, top });
  }, [open, submenu]);

  if (!open || !position) return null;

  const run = (action) => () => {
    action?.();
    onClose();
  };
  const toggleSub = (key) => ({
    open: submenu === key,
    setOpen: (value) => setSubmenu(value ? key : null),
  });

  return (
    <div
      ref={menuRef}
      className="scm"
      style={{ left: placement.left, top: placement.top }}
      role="menu"
      aria-label="Scene context menu"
    >
      <div className="scm-main">
        {hasSelection && (
          <>
            <Item icon={Copy} label="Copy" shortcut="Ctrl+Alt+C" onClick={run(onCopy)} />
            <Item
              icon={ClipboardPaste}
              label="Paste"
              shortcut="Ctrl+Alt+V"
              disabled={!canPaste}
              onClick={run(onPaste)}
            />
            <Item
              icon={CopyPlus}
              label="Duplicate"
              shortcut="Ctrl+Alt+D"
              onClick={run(onDuplicate)}
            />
            <Separator />
            <Item
              icon={EyeOff}
              label={objectVisible ? "Hide" : "Show"}
              shortcut="Ctrl+Alt+H"
              onClick={run(onToggleHide)}
            />
            <Item
              icon={Eye}
              label="Isolate selection"
              shortcut="Ctrl+Alt+I"
              checked={view.isolate}
              onClick={run(onIsolate)}
            />
            <Item icon={Focus} label="Frame selection" shortcut="Ctrl+Alt+F" onClick={run(onFocus)} />
            {onSetOrigin && <OriginControl onChange={(value) => { onSetOrigin(value); onClose(); }} />}
            <Separator />
          </>
        )}

        {!hasSelection && (
          <>
            <Item
              icon={ClipboardPaste}
              label="Paste"
              shortcut="Ctrl+Alt+V"
              disabled={!canPaste}
              onClick={run(onPaste)}
            />
            <Separator />
          </>
        )}

        <div className="scm-sub-anchor">
          <Item
            icon={Plus}
            label="Add"
            submenu={{ ...toggleSub("add"), open: submenu === "add" }}
            onHover={() => setSubmenu("add")}
          />
          {submenu === "add" && (
            <div
              ref={flyoutRef}
              className="scm-flyout"
              style={{ top: flyoutOffset.top, left: flyoutOffset.left }}
              role="menu"
            >
              <Group label="Meshes" />
              {PRIMITIVES.map((item) => (
                <Item
                  key={item.key}
                  icon={Box}
                  label={item.label}
                  shortcut={item.key === "cube" ? "Ctrl+Alt+A" : ""}
                  onClick={run(() => onAddMesh(item))}
                />
              ))}
              <Separator />
              <Group label="Lights" />
              {LIGHTS.map((item) => (
                <Item
                  key={item.key}
                  icon={Lightbulb}
                  label={`${item.label} light`}
                  onClick={run(() => onAddLight(item))}
                />
              ))}
              <Separator />
              <Group label="Curves" />
              {CURVES.map((item) => (
                <Item
                  key={item.key}
                  icon={Spline}
                  label={`${item.label} curve`}
                  onClick={run(() => onAddCurve(item))}
                />
              ))}
              <Separator />
              <Item icon={Type} label="Text" onClick={run(onAddText)} />
              <Item icon={UploadCloud} label="Upload model…" onClick={run(onUpload)} />
            </div>
          )}
        </div>

        <div className="scm-sub-anchor">
          <Item
            icon={Eye}
            label="View"
            submenu={{ ...toggleSub("view"), open: submenu === "view" }}
            onHover={() => setSubmenu("view")}
          />
          {submenu === "view" && (
            <div
              ref={flyoutRef}
              className="scm-flyout"
              style={{ top: flyoutOffset.top, left: flyoutOffset.left }}
              role="menu"
            >
              <Item
                icon={Grid3x3}
                label="Grid"
                shortcut="Ctrl+Alt+G"
                checked={view.grid}
                onClick={run(() => onToggleView("grid"))}
              />
              <Item
                icon={Layers3}
                label="Helpers"
                shortcut="Ctrl+Alt+K"
                checked={view.helpers}
                onClick={run(() => onToggleView("helpers"))}
              />
              <Item
                icon={Box}
                label="Wireframe"
                shortcut="Ctrl+Alt+W"
                checked={view.wireframe}
                onClick={run(() => onToggleView("wireframe"))}
              />
              <Item
                icon={LuRotate3D}
                label="Auto-rotate"
                shortcut="Ctrl+Alt+T"
                checked={view.autoRotate}
                onClick={run(() => onToggleView("autoRotate"))}
              />
              <Separator />
              <Group label="Camera" />
              {CAMERAS.map((camera) => (
                <Item
                  key={camera.key}
                  icon={camera.key === "top" ? Layers3 : LuMove3D}
                  label={camera.label}
                  onClick={run(() => onCamera(camera.key))}
                />
              ))}
              <Separator />
              <Item icon={LuScale3D} label="Reset view" shortcut="Ctrl+Alt+R" onClick={run(onResetView)} />
            </div>
          )}
        </div>

        <div className="scm-sub-anchor">
          <Item
            icon={LuCrosshair}
            label="3D Cursor"
            submenu={{ ...toggleSub("cursor"), open: submenu === "cursor" }}
            onHover={() => setSubmenu("cursor")}
          />
          {submenu === "cursor" && (
            <div
              ref={flyoutRef}
              className="scm-flyout"
              style={{ top: flyoutOffset.top, left: flyoutOffset.left }}
              role="menu"
            >
              <Item
                icon={LuCrosshair}
                label="Place cursor here"
                disabled={!point}
                onClick={run(onPlaceCursor)}
              />
              <Item icon={LuMove3D} label="Move to selection" disabled={!canCursorToSelection} onClick={run(onCursorToSelection)} />
              <Item icon={LuMove3D} label="Move to view center" onClick={run(onCursorToView)} />
              <Item icon={LuScale3D} label="Reset to origin" onClick={run(onResetCursor)} />
              <Separator />
              <Item
                icon={Eye}
                label="Show 3D cursor"
                shortcut="Ctrl+Alt+B"
                checked={cursorVisible}
                onClick={run(onToggleCursor)}
              />
            </div>
          )}
        </div>

        {hasSelection && (
          <>
            <Separator />
            <Item
              icon={Trash2}
              label="Delete"
              shortcut="Ctrl+Alt+X"
              danger
              onClick={run(onDelete)}
            />
          </>
        )}
      </div>
    </div>
  );
}

SceneContextMenu.propTypes = {
  onSetOrigin: PropTypes.func,
  open: PropTypes.bool,
  position: PropTypes.shape({ x: PropTypes.number, y: PropTypes.number }),
  point: PropTypes.arrayOf(PropTypes.number),
  hasSelection: PropTypes.bool,
  objectVisible: PropTypes.bool,
  canPaste: PropTypes.bool,
  canCursorToSelection: PropTypes.bool,
  view: PropTypes.shape({
    grid: PropTypes.bool,
    helpers: PropTypes.bool,
    wireframe: PropTypes.bool,
    autoRotate: PropTypes.bool,
    isolate: PropTypes.bool,
    cursor: PropTypes.bool,
  }).isRequired,
  cursorVisible: PropTypes.bool,
  onClose: PropTypes.func.isRequired,
  onCopy: PropTypes.func.isRequired,
  onPaste: PropTypes.func.isRequired,
  onDuplicate: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  onToggleHide: PropTypes.func.isRequired,
  onIsolate: PropTypes.func.isRequired,
  onFocus: PropTypes.func.isRequired,
  onAddMesh: PropTypes.func.isRequired,
  onAddLight: PropTypes.func.isRequired,
  onAddCurve: PropTypes.func.isRequired,
  onAddText: PropTypes.func.isRequired,
  onUpload: PropTypes.func.isRequired,
  onToggleView: PropTypes.func.isRequired,
  onCamera: PropTypes.func.isRequired,
  onResetView: PropTypes.func.isRequired,
  onPlaceCursor: PropTypes.func.isRequired,
  onResetCursor: PropTypes.func.isRequired,
  onCursorToSelection: PropTypes.func.isRequired,
  onCursorToView: PropTypes.func.isRequired,
  onToggleCursor: PropTypes.func.isRequired,
};

SceneContextMenu.defaultProps = {
  open: false,
  position: null,
  point: null,
  hasSelection: false,
  objectVisible: true,
  canPaste: false,
  canCursorToSelection: false,
  cursorVisible: true,
};
