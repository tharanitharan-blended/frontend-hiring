// Creates an empty or initialized B-Canvas document.
import { Schema, type Node } from "prosemirror-model";
import { textNode } from "../nodes/text/schema";
import { textColorMark, boldMark, italicMark, underlineMark, strikeMark, } from "../nodes/text/schema";
import { pageNode } from "../pages/create-page";
import { imageNode } from "../nodes/image/schema";
export type { ImageAttributes } from "../nodes/image/types";
import { videoNode } from "../nodes/video/schema";
import { model3dNode } from "../nodes/three-d/schema";
export const bCanvasSchema = new Schema({
  nodes: {
    doc: {
      content: "page+",
    },
    page: pageNode,
    paragraph: textNode,
    model3d: model3dNode,
    video: videoNode,
    image: imageNode,
    text: { group: "inline" },
  },
  marks: {
    textColor: textColorMark,
    bold: boldMark,
    italic: italicMark,
    underline: underlineMark,
    strike: strikeMark,
  },
});

export function createDocument(initialText?: string): Node {
  if (initialText) {
    return bCanvasSchema.node("doc", null, [
      bCanvasSchema.node("page", null, [
        bCanvasSchema.node("paragraph", null, [
          bCanvasSchema.text(initialText),
        ]),
      ]),
    ]);
  }
  return bCanvasSchema.topNodeType.createAndFill()!;
}
