import type { Command } from "prosemirror-state";
import type { TextAlignment } from "../../nodes/text/types";

export function setAlignment(align: TextAlignment): Command {
  return (state, dispatch) => {
    const { from, to } = state.selection;
    let changed = false;
    const tr = state.tr; // tr means transation we will be changing the nodes in this transaction and dspatch this where the editor is updated
    state.doc.nodesBetween(from, to,(node,pos)=>{
        if(node.type.name==="paragraph"&&node.attrs.align!==align){
            tr.setNodeMarkup(pos,undefined,{...node.attrs,align});
            changed=true;
        }
    });
    if(!changed) return false;
    if(dispatch) dispatch(tr);
    return changed;
  };
}
