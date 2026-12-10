// Creates an empty or initialized B-Canvas document.
import { Schema, type Node } from "prosemirror-model";
import { textNode } from "../nodes/text/schema";
import { textColorMark } from "../nodes/text/schema";
import { pageNode } from "../pages/create-page";
export const bCanvasSchema = new Schema({
  nodes: {
    doc: {
      content: "page+",
    },
    page:pageNode,
    paragraph: textNode,
    text: { group: "inline" },
  },
  marks: {
    textColor: textColorMark,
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
