// Creates a page node and provides commands for adding pages and changing page layout.
import type { Node, NodeSpec, Schema } from "prosemirror-model";
import { type Command, TextSelection } from "prosemirror-state";

export type PageColumns = 1 | 2;

export interface PageAttrs {
  columns?: PageColumns;
  manual?: boolean;
}

export const pageNode: NodeSpec = {
  content: "block+",
  attrs: {
    columns: { default: 1 },
    manual: { default: false },
  },
  parseDOM: [
    {
      tag: "div.b-canvas-page",
      getAttrs(dom) {
        const el = dom as HTMLElement;
        const columns = el.dataset.columns === "2" ? 2 : 1;
        const manual = el.dataset.manual === "true";
        return { columns, manual };
      },
    },
  ],
  toDOM(node) {
    const columns = node.attrs.columns === 2 ? "2" : "1";
    const attrs: Record<string, string> = {
      class: "b-canvas-page",
      "data-columns": columns,
    };
    if (node.attrs.manual) {
      attrs["data-manual"] = "true";
    }
    return ["div", attrs, 0];
  },
};

export function createPage(
  schema: Schema,
  blocks?: Node[],
  attrs?: PageAttrs,
): Node {
  const pageAttrs = {
    columns: attrs?.columns === 2 ? 2 : 1,
    manual: Boolean(attrs?.manual),
  };

  if (blocks && blocks.length > 0) {
    return schema.nodes.page.create(pageAttrs, blocks);
  }
  return schema.nodes.page.createAndFill(pageAttrs)!;
}

/**
 * Finds the page index and start position containing the current selection.
 */
export function findActivePageIndex(doc: Node, pos: number): number {
  let offset = 0;
  for (let i = 0; i < doc.childCount; i++) {
    const child = doc.child(i);
    if (pos >= offset && pos <= offset + child.nodeSize) {
      return i;
    }
    offset += child.nodeSize;
  }
  return 0;
}

export function setPageLayout(columns: PageColumns, pageIndex?: number): Command {
  return (state, dispatch) => {
    const targetIndex =
      pageIndex !== undefined
        ? pageIndex
        : findActivePageIndex(state.doc, state.selection.from);

    if (targetIndex < 0 || targetIndex >= state.doc.childCount) {
      return false;
    }

    let pos = 0;
    for (let i = 0; i < targetIndex; i++) {
      pos += state.doc.child(i).nodeSize;
    }

    const page = state.doc.child(targetIndex);
    if (page.attrs.columns === columns) {
      return false;
    }

    if (dispatch) {
      const tr = state.tr.setNodeMarkup(pos, undefined, {
        ...page.attrs,
        columns,
      });
      dispatch(tr);
    }
    return true;
  };
}

export function addPage(columns: PageColumns = 1): Command {
  return (state, dispatch) => {
    const newPage = createPage(state.schema, undefined, {
      columns,
      manual: true,
    });
    if (dispatch) {
      const insertPos = state.doc.content.size;
      const tr = state.tr.insert(insertPos, newPage);
      // Place cursor inside the new page's initial paragraph
      const cursorPos = Math.min(insertPos + 2, tr.doc.content.size);
      tr.setSelection(TextSelection.near(tr.doc.resolve(cursorPos)));
      dispatch(tr);
    }
    return true;
  };
}
