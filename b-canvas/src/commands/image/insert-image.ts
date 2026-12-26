
import type { Command } from "prosemirror-state";

export interface InsertImageOptions {
  src: string;
  alt?: string;
  width?: number;
  height?: number;
}

export function insertImage(options: InsertImageOptions): Command {
  return (state, dispatch) => {
    // Get the image node type from the editor schema.
    const imageType = state.schema.nodes.image;

    // Stop if the image node is not registered.
    if (!imageType) return false;

    // Create an image node using the supplied attributes.
    const image = imageType.create({
      src: options.src,
      alt: options.alt ?? "",
      width: options.width ?? 300,
      height: options.height ?? 200,
    });

    // Insert the image at the current selection.
    const tr = state.tr.replaceSelectionWith(image).scrollIntoView();

    if (dispatch) {
      dispatch(tr);
    }

    return true;
  };
}
