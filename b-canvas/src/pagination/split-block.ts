import type { Node } from "prosemirror-model";
import { DEFAULT_CHARS_PER_LINE, DEFAULT_LINE_HEIGHT } from "./measure-block";
export function splitBlockToFit(
    node:Node,
    remainingHeight:number,
    lineHeight=DEFAULT_LINE_HEIGHT,
    charsPerLine=DEFAULT_CHARS_PER_LINE
):[Node,Node]|null{
    if(node.type.name!=="paragraph"||node.content.size===0){
        return null;
    }
    const maxLines=Math.floor(remainingHeight/lineHeight);
    if(maxLines<1) return null;
    let splitOffset=maxLines*charsPerLine;
    if(splitOffset>=node.content.size) return null;
    const textBefore=node.textBetween(0,splitOffset);
    const lastSpace=textBefore.lastIndexOf(" ");
    if(lastSpace>0){
        splitOffset=lastSpace+1;
    }
    const firstPart=node.copy(node.content.cut(0,splitOffset));
    const restPart=node.type.create(
        {...node.attrs, splitContinuation:true},
        node.content.cut(splitOffset)
    );
    if(firstPart.content.size===0||restPart.content.size===0){
        return null;
    }
    return [firstPart,restPart];
}