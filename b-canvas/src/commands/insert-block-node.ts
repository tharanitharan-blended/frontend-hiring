// Shared helper to insert a block atom node (image, video, 3D) without overwriting a selected media node.
import type { Node } from "prosemirror-model";
import { type Command, NodeSelection } from "prosemirror-state";

export function insertBlockNode(node: Node): Command {
  return (state, dispatch) => {
    if (dispatch) {
      let tr = state.tr;
      let targetPos: number;

      if (state.selection instanceof NodeSelection) {
        const insertPos = state.selection.to;
        tr = tr.insert(insertPos, node);
        targetPos = insertPos;
      } else {
        const beforeFrom = state.selection.from;
        tr = tr.replaceSelectionWith(node);
        // Locate inserted node near the cursor
        targetPos = Math.max(0, tr.selection.from - node.nodeSize);
        if (tr.doc.nodeAt(targetPos)?.type !== node.type) {
          targetPos = beforeFrom;
        }
      }

      if (tr.doc.nodeAt(targetPos)?.type === node.type) {
        tr.setSelection(NodeSelection.create(tr.doc, targetPos));
      }
      dispatch(tr);
    }
    return true;
  };
}
