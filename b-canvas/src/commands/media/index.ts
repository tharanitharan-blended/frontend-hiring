import type { Command } from "prosemirror-state";
import type { ImageAttrs, MediaAlignment } from "../../nodes/image/types";
import type { Model3DAttrs } from "../../nodes/model3d/types";
import type { VideoAttrs } from "../../nodes/video/types";

function insertBlockNode(nodeName: string, attrs: Record<string, unknown>): Command {
  return (state, dispatch) => {
    const nodeType = state.schema.nodes[nodeName];
    if (!nodeType) return false;
    const node = nodeType.create(attrs);
    if (dispatch) {
      const tr = state.tr.replaceSelectionWith(node);
      dispatch(tr.scrollIntoView());
    }
    return true;
  };
}

export function insertImage(attrs: Partial<ImageAttrs> & { src: string }): Command {
  return insertBlockNode("image", {
    alt: "",
    width: 420,
    height: 260,
    align: "center",
    ...attrs,
  });
}

export function insertVideo(attrs: Partial<VideoAttrs> & { src: string }): Command {
  return insertBlockNode("video", {
    width: 460,
    height: 260,
    align: "center",
    controls: true,
    ...attrs,
  });
}

export function insertModel3D(attrs: Partial<Model3DAttrs> = {}): Command {
  return insertBlockNode("model3d", {
    src: "",
    name: "3D Object",
    shape: "cube",
    color: "#4f46e5",
    width: 420,
    height: 260,
    align: "center",
    ...attrs,
  });
}

export function setMediaAlignment(align: MediaAlignment): Command {
  return (state, dispatch) => {
    const { from, to } = state.selection;
    let changed = false;
    const tr = state.tr;
    state.doc.nodesBetween(from, to, (node, pos) => {
      if (
        (node.type.name === "image" ||
          node.type.name === "video" ||
          node.type.name === "model3d") &&
        node.attrs.align !== align
      ) {
        tr.setNodeMarkup(pos, undefined, { ...node.attrs, align });
        changed = true;
      }
    });
    if (!changed) return false;
    if (dispatch) dispatch(tr);
    return true;
  };
}
