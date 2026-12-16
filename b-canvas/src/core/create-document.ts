// Creates an empty or initialized B-Canvas document.
import { Schema, type Node } from "prosemirror-model";
import { imageNode } from "../nodes/image/schema";
import {
  boldMark,
  fontFamilyMark,
  fontSizeMark,
  italicMark,
  strikeMark,
  textColorMark,
  textNode,
  underlineMark,
} from "../nodes/text/schema";
import { threeDNode } from "../nodes/three-d/schema";
import { videoNode } from "../nodes/video/schema";
import { pageNode } from "../pages/create-page";

export const bCanvasSchema = new Schema({
  nodes: {
    doc: {
      content: "page+",
    },
    page: pageNode,
    paragraph: textNode,
    image: imageNode,
    video: videoNode,
    threeD: threeDNode,
    text: { group: "inline" },
  },
  marks: {
    textColor: textColorMark,
    bold: boldMark,
    italic: italicMark,
    underline: underlineMark,
    strike: strikeMark,
    fontFamily: fontFamilyMark,
    fontSize: fontSizeMark,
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
