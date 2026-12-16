// ProseMirror plugin that keeps document page nodes reflowed to maxHeight.
import type { Node } from "prosemirror-model";
import { NodeSelection, Plugin, PluginKey, TextSelection } from "prosemirror-state";
import { createPage } from "../pages/create-page";
import { createCachedMeasure } from "./createCachedMeasure";
import { paginateDocument } from "./paginate-document";
import type { PaginatedPage } from "./types";

export const paginationPluginKey = new PluginKey("b-canvas-pagination");

export interface PaginationPluginConfig {
  maxHeight: number;
}

interface LogicalSelectionLocation {
  kind: "node" | "text";
  blockIndex: number;
  textOffset: number;
}

function pagesMatchDoc(doc: Node, pages: PaginatedPage[]): boolean {
  if (doc.childCount !== pages.length) return false;
  for (let i = 0; i < pages.length; i++) {
    const pageNode = doc.child(i);
    const targetPage = pages[i];
    if ((pageNode.attrs.columns ?? 1) !== (targetPage.columns ?? 1)) return false;
    if (Boolean(pageNode.attrs.manual) !== Boolean(targetPage.manual)) return false;
    if (pageNode.childCount !== targetPage.blocks.length) return false;
    for (let j = 0; j < targetPage.blocks.length; j++) {
      if (!pageNode.child(j).eq(targetPage.blocks[j])) return false;
    }
  }
  return true;
}

function getLogicalBlocksWithPositions(doc: Node) {
  const entries: { logicalIndex: number; pos: number; node: Node; textStartOffset: number }[] = [];
  let logicalIndex = -1;
  let runningTextOffset = 0;

  doc.forEach((pageNode, pageOffset) => {
    if (pageNode.type.name !== "page") return;
    pageNode.forEach((block, blockOffset) => {
      const pos = pageOffset + 1 + blockOffset;
      const isContinuation =
        block.type.name === "paragraph" &&
        block.attrs.splitContinuation === true &&
        logicalIndex >= 0;

      if (!isContinuation) {
        logicalIndex += 1;
        runningTextOffset = 0;
      }

      entries.push({
        logicalIndex,
        pos,
        node: block,
        textStartOffset: runningTextOffset,
      });

      runningTextOffset += block.textContent.length;
    });
  });

  return entries;
}

function captureSelectionLocation(
  doc: Node,
  selection: NodeSelection | TextSelection | { from: number },
): LogicalSelectionLocation {
  const blocks = getLogicalBlocksWithPositions(doc);
  const pos = selection.from;

  if (selection instanceof NodeSelection) {
    const match = blocks.find((entry) => entry.pos === pos);
    if (match) {
      return { kind: "node", blockIndex: match.logicalIndex, textOffset: 0 };
    }
  }

  for (let i = 0; i < blocks.length; i++) {
    const entry = blocks[i];
    const start = entry.pos;
    const end = start + entry.node.nodeSize;
    if (pos >= start && pos <= end) {
      let innerOffset = 0;
      const contentStart = start + 1;
      if (pos > contentStart) {
        entry.node.nodesBetween(0, Math.min(pos - contentStart, entry.node.content.size), (child, childPos) => {
          if (child.isText && child.text) {
            const limit = Math.min(pos - contentStart - childPos, child.text.length);
            if (limit > 0) innerOffset += limit;
          }
        });
      }
      return {
        kind: "text",
        blockIndex: entry.logicalIndex,
        textOffset: entry.textStartOffset + innerOffset,
      };
    }
  }

  return { kind: "text", blockIndex: 0, textOffset: 0 };
}

function restoreSelection(doc: Node, location: LogicalSelectionLocation) {
  const blocks = getLogicalBlocksWithPositions(doc);

  if (location.kind === "node") {
    const target = blocks.find((entry) => entry.logicalIndex === location.blockIndex);
    if (target && target.node.isAtom) {
      return NodeSelection.create(doc, target.pos);
    }
  }

  const matchingChunks = blocks.filter(
    (entry) => entry.logicalIndex === location.blockIndex,
  );
  if (matchingChunks.length > 0) {
    for (const chunk of matchingChunks) {
      const chunkLen = chunk.node.textContent.length;
      const chunkEnd = chunk.textStartOffset + chunkLen;
      if (location.textOffset <= chunkEnd || chunk === matchingChunks[matchingChunks.length - 1]) {
        const targetOffsetInChunk = Math.max(0, location.textOffset - chunk.textStartOffset);
        let remaining = targetOffsetInChunk;
        let resolvedPos = Math.min(chunk.pos + 1 + chunk.node.content.size, doc.content.size);

        chunk.node.descendants((child, childPos) => {
          if (remaining < 0) return false;
          if (child.isText && child.text) {
            if (remaining <= child.text.length) {
              resolvedPos = chunk.pos + 1 + childPos + remaining;
              remaining = -1;
              return false;
            }
            remaining -= child.text.length;
          }
          return true;
        });

        if (chunk.node.content.size === 0) {
          resolvedPos = chunk.pos + 1;
        }
        return TextSelection.near(doc.resolve(Math.min(resolvedPos, doc.content.size)));
      }
    }
  }

  return TextSelection.near(doc.resolve(Math.min(2, doc.content.size)));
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

      const location = captureSelectionLocation(newState.doc, newState.selection);
      const pageNodes = pages.map((page) =>
        createPage(newState.schema, page.blocks, {
          columns: page.columns ?? 1,
          manual: page.manual ?? false,
        }),
      );
      const nextDoc = newState.schema.nodes.doc.create(null, pageNodes);
      const nextSelection = restoreSelection(nextDoc, location);

      const tr = newState.tr.replaceWith(
        0,
        newState.doc.content.size,
        pageNodes,
      );
      tr.setSelection(nextSelection);
      if (heightChanged && !docChanged) {
        tr.setMeta("addToHistory", false);
      }
      return tr;
    },
  });
}
