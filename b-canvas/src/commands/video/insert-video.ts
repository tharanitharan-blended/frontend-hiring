// Creates a ProseMirror command that inserts a video node at the current selection.

import type { Command } from "prosemirror-state";

export interface InsertVideoOptions {
  src: string;
  width?: number;
  height?: number;
}

export function insertVideo(options: InsertVideoOptions): Command {
  return (state, dispatch) => {
    const videoType = state.schema.nodes.video;

    if (!videoType) {
      return false;
    }

    const video = videoType.create({
      src: options.src,
      width: options.width ?? 500,
      height: options.height ?? 300,
    });

    const tr = state.tr.replaceSelectionWith(video).scrollIntoView();

    if (dispatch) {
      dispatch(tr);
    }

    return true;
  };
}
