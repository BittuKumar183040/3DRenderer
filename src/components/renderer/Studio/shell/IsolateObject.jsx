import { useEffect } from "react";
import PropTypes from "prop-types";

/**
 * Temporarily hides every mesh that is not the selection (or one of its
 * ancestors/descendants), restoring the author-set visibility afterwards.
 */
export default function IsolateObject({ enabled, root, selected }) {
  useEffect(() => {
    if (!root) return;
    const keep = new Set();
    if (enabled && selected) {
      for (let node = selected; node; node = node.parent) keep.add(node);
      selected.traverse?.((node) => keep.add(node));
    }
    // Editor overlays (3D cursor, curve handles) are not scene content and
    // must stay visible while an object is isolated.
    const isOverlay = (node) => {
      for (let current = node; current; current = current.parent) {
        if (current.userData?.studioSkipRay || current.userData?.studioOverlay) {
          return true;
        }
      }
      return false;
    };
    root.traverse?.((node) => {
      if (!node.isMesh && !node.isPoints && !node.isLine) return;
      if (isOverlay(node)) return;
      if (node.userData.studioVisible === undefined) {
        node.userData.studioVisible = node.visible;
      }
      node.visible =
        enabled && selected ? keep.has(node) : node.userData.studioVisible;
    });
  }, [enabled, root, selected]);

  return null;
}

IsolateObject.propTypes = {
  enabled: PropTypes.bool,
  root: PropTypes.object,
  selected: PropTypes.object,
};
