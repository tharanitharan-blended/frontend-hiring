// ProseMirror plugin that keeps document page nodes reflowed to maxHeight.
import type { Node } from "prosemirror-model";
import { Plugin, PluginKey, TextSelection } from "prosemirror-state";
import { createPage } from "../pages/create-page";
import { createCachedMeasure } from "./createCachedMeasure";
import { paginateDocument } from "./paginate-document";

export const paginationPluginKey = new PluginKey("b-canvas-pagination");

export interface PaginationPluginConfig {
  maxHeight: number;
}

function pagesMatchDoc(doc: Node, pages: { blocks: Node[] }[]): boolean {
  if (doc.childCount !== pages.length) return false;
  for (let i = 0; i < pages.length; i++) {
    const pageNode = doc.child(i);
    const targetBlocks = pages[i].blocks;
    if (pageNode.childCount !== targetBlocks.length) return false;
    for (let j = 0; j < targetBlocks.length; j++) {
      if (!pageNode.child(j).eq(targetBlocks[j])) return false;
    }
  }
  return true;
}

function getTextOffset(doc: Node, targetPos: number): number {
  let offset = 0;
  doc.nodesBetween(0, targetPos, (node, pos) => {
    if (node.isText && node.text) {
      const end = Math.min(targetPos - pos, node.text.length);
      if (end > 0) offset += end;
    }
  });
  return offset;
}

function posFromTextOffset(doc: Node, targetOffset: number): number {
  let remaining = targetOffset;
  let foundPos = Math.min(2, doc.content.size);

  doc.descendants((node, pos) => {
    if (remaining < 0) return false;
    if (node.isText && node.text) {
      if (remaining <= node.text.length) {
        foundPos = pos + remaining;
        remaining = -1;
        return false;
      }
      remaining -= node.text.length;
    }
    return true;
  });

  return foundPos;
}

export function createPaginationPlugin(config: PaginationPluginConfig): Plugin {
  const measure = createCachedMeasure();
  let lastMaxHeight = config.maxHeight;

  return new Plugin({
    key: paginationPluginKey,
    appendTransaction(transactions, _oldState, newState) {
      if (config.maxHeight <= 0) return null;

      const docChanged = transactions.some((tr) => tr.docChanged);
      const heightChanged = config.maxHeight !== lastMaxHeight;
      if (!docChanged && !heightChanged) return null;
      lastMaxHeight = config.maxHeight;

      const { pages } = paginateDocument(
        newState.doc,
        { maxHeight: config.maxHeight },
        measure,
      );
      if (pagesMatchDoc(newState.doc, pages)) return null;

      const textOffset = getTextOffset(newState.doc, newState.selection.from);
      const pageNodes = pages.map((p) => createPage(newState.schema, p.blocks));
      const nextDoc = newState.schema.nodes.doc.create(null, pageNodes);
      const mappedPos = posFromTextOffset(nextDoc, textOffset);

      const tr = newState.tr.replaceWith(
        0,
        newState.doc.content.size,
        pageNodes,
      );
      tr.setSelection(TextSelection.near(tr.doc.resolve(mappedPos)));
      if (heightChanged && !docChanged) {
        tr.setMeta("addToHistory", false);
      }
      return tr;
    },
  });
}
