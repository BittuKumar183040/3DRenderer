import * as THREE from "three";

export function setObjectOrigin(selected, placement, cursor) {
  if (!selected?.parent) return false;
  selected.updateWorldMatrix(true, true);
  const bounds = new THREE.Box3().setFromObject(selected, true);
  if (bounds.isEmpty() || selected.matrixWorld.determinant() === 0) return false;
  const target = bounds.getCenter(new THREE.Vector3());
  if (placement === "3D cursor") target.fromArray(cursor);
  if (placement === "Left") target.x = bounds.min.x;
  if (placement === "Right") target.x = bounds.max.x;
  if (placement === "Top") target.y = bounds.max.y;
  if (placement === "Bottom") target.y = bounds.min.y;
  const offset = selected.worldToLocal(target.clone());
  // Compensate in local space so the visible model stays in place.
  if (selected.geometry) {
    selected.geometry = selected.geometry.clone();
    selected.geometry.translate(-offset.x, -offset.y, -offset.z);
  }
  for (const child of selected.children) {
    child.position.sub(offset);
    child.updateMatrix();
  }
  selected.position.copy(selected.parent.worldToLocal(target));
  selected.updateMatrix();
  selected.updateWorldMatrix(false, true);
  return true;
}
