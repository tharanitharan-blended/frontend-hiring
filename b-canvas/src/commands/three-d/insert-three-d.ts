// Creates a ProseMirror command that inserts a 3D scene node at the current selection.
import type { Command } from "prosemirror-state";
import type { ThreeDNodeAttrs } from "../../nodes/three-d/types";
import { insertBlockNode } from "../insert-block-node";

export function insertThreeD(attrs: ThreeDNodeAttrs = {}): Command {
  return (state, dispatch, view) => {
    const threeDType = state.schema.nodes.threeD;
    if (!threeDType) return false;

    const node = threeDType.create({
      shape: attrs.shape ?? "cube",
      src: attrs.src ?? "",
      modelData: attrs.modelData ?? "",
      label: attrs.label ?? "3D Object",
      color: attrs.color ?? "#c5108d",
      width: attrs.width ?? 360,
      height: attrs.height ?? 240,
      align: attrs.align ?? "center",
      verticalAlign: attrs.verticalAlign ?? "top",
      rotationX: attrs.rotationX ?? 22,
      rotationY: attrs.rotationY ?? 36,
    });

    return insertBlockNode(node)(state, dispatch, view);
  };
}
