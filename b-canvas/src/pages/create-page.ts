// Creates a page node with the package's default root content.
import type { Node, NodeSpec, Schema } from "prosemirror-model";
export const pageNode: NodeSpec = {
  content: "block+",
  parseDOM: [{ tag: "div.b-canvas-page" }],
  toDOM(node) {
    return ["div", { class: "b-canvas-page" }, 0];
  },
};
export function createPage(schema: Schema, blocks?: Node[]): Node {
  if (blocks && blocks.length > 0) {
    return schema.nodes.page.create(null, blocks);
  }
  return schema.nodes.page.createAndFill()!;
}
