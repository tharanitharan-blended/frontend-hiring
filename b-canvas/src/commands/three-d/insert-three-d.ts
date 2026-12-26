// Creates a ProseMirror command that inserts a 3D scene node at the current selection.
import type { Command } from "prosemirror-state";

export interface InsertModel3DOptions {
  src: string;
  alt?: string;
  width?: number;
  height?: number;
}

export function insertModel3D(
  options: InsertModel3DOptions,
): Command {
  return (state, dispatch) => {
    const modelType = state.schema.nodes.model3d;

    if (!modelType) {
      return false;
    }

    const model = modelType.create({
      src: options.src,
      alt: options.alt ?? "3D Model",
      width: options.width ?? 500,
      height: options.height ?? 350,
    });

    const tr = state.tr.replaceSelectionWith(model).scrollIntoView();

    if (dispatch) {
      dispatch(tr);
    }

    return true;
  };
}
