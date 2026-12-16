// Creates a ProseMirror command that inserts an image node at the current selection.
import type { Command } from "prosemirror-state";
import type { ImageNodeAttrs } from "../../nodes/image/types";
import { insertBlockNode } from "../insert-block-node";

export function insertImage(attrs: ImageNodeAttrs): Command {
  return (state, dispatch, view) => {
    const imageType = state.schema.nodes.image;
    if (!imageType || !attrs.src) return false;

    const node = imageType.create({
      src: attrs.src,
      alt: attrs.alt ?? "",
      width: attrs.width ?? 392,
      height: attrs.height ?? 277,
      align: attrs.align ?? "center",
      verticalAlign: attrs.verticalAlign ?? "top",
      caption: attrs.caption ?? "",
    });

    return insertBlockNode(node)(state, dispatch, view);
  };
}
