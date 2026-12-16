// Creates a ProseMirror command that inserts a video node at the current selection.
import type { Command } from "prosemirror-state";
import type { VideoNodeAttrs } from "../../nodes/video/types";
import { insertBlockNode } from "../insert-block-node";

export function insertVideo(attrs: VideoNodeAttrs): Command {
  return (state, dispatch, view) => {
    const videoType = state.schema.nodes.video;
    if (!videoType || !attrs.src) return false;

    const node = videoType.create({
      src: attrs.src,
      poster: attrs.poster ?? "",
      title: attrs.title ?? "",
      width: attrs.width ?? 450,
      height: attrs.height ?? 300,
      align: attrs.align ?? "center",
      verticalAlign: attrs.verticalAlign ?? "top",
      controls: attrs.controls ?? true,
    });

    return insertBlockNode(node)(state, dispatch, view);
  };
}
