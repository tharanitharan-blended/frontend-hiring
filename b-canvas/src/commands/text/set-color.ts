// Creates a ProseMirror command that applies a text color mark to the selection.
import type {Command} from "prosemirror-state";

export function setColor(color:string):Command{
    return (state, dispatch)=>{
        const markType=state.schema.marks.textColor;
        if(!markType) return false;
        const {from, to, empty}=state.selection;
        const mark= markType.create({color});
        if(dispatch){
            const tr= state.tr;
            if(empty){
                tr.addMark(from,to,mark);
            }
            else{
                tr.addStoredMark(mark);
            }
            dispatch(tr);
        }
        return true;
    };
}
