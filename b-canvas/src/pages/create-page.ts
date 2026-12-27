
import type { Node, NodeSpec, Schema } from "prosemirror-model";

export const pageNode: NodeSpec = {
  content: "block+",
  attrs: {
    manualBreak: { default: false },
  },
  parseDOM: [
    {
      tag: "div.b-canvas-page",
      getAttrs(dom) {
        return {
          manualBreak: (dom as HTMLElement).dataset.manualBreak === "true",
        };
      },
    },
  ],
  toDOM(node) {
    const attrs: Record<string, string> = { class: "b-canvas-page" };
    if (node.attrs.manualBreak) {
      attrs["data-manual-break"] = "true";
    }
    return ["div", attrs, 0];
  },
};

export function createPage(
  schema: Schema,
  blocks?: Node[],
  options?: { manualBreak?: boolean },
): Node {
  const attrs = options?.manualBreak ? { manualBreak: true } : null;
  if (blocks && blocks.length > 0) {
    return schema.nodes.page.create(attrs, blocks);
  }
  return schema.nodes.page.createAndFill(attrs)!;
}
