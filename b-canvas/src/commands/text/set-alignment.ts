// Creates ProseMirror commands that apply horizontal and vertical block alignment.
import type { Command } from "prosemirror-state";
import type { TextAlignment, VerticalAlignment } from "../../nodes/text/types";

const ALIGNABLE_BLOCKS = new Set(["paragraph", "image", "video", "threeD"]);

function updateBlockAttr<K extends "align" | "verticalAlign">(
  attrName: K,
  value: K extends "align" ? TextAlignment : VerticalAlignment,
): Command {
  return (state, dispatch) => {
    const { from, to } = state.selection;
    let changed = false;
    const tr = state.tr;

    state.doc.nodesBetween(from, to, (node, pos) => {
      if (ALIGNABLE_BLOCKS.has(node.type.name) && node.attrs[attrName] !== value) {
        tr.setNodeMarkup(pos, undefined, { ...node.attrs, [attrName]: value });
        changed = true;
      }
    });

    if (!changed) return false;
    if (dispatch) dispatch(tr);
    return true;
  };
}

export function setAlignment(align: TextAlignment): Command {
  return updateBlockAttr("align", align);
}

export function setVerticalAlignment(verticalAlign: VerticalAlignment): Command {
  return updateBlockAttr("verticalAlign", verticalAlign);
}
