
import type { Node } from "prosemirror-model";
import { measureBlock } from "./measure-block";
import { splitBlockToFit } from "./split-block";
import type {
  BlockMeasureFn,
  PageGeometry,
  PaginatedPage,
  PaginationResult,
} from "./types";

interface BlockItem {
  node: Node;
  startsManualPage: boolean;
}

export function paginateDocument(
  doc: Node,
  geometry: PageGeometry,
  measure: BlockMeasureFn = measureBlock,
): PaginationResult {
  const pages: PaginatedPage[] = [];
  let currentPage: PaginatedPage = {
    pageNumber: 1,
    blocks: [],
    usedHeight: 0,
    overflowed: false,
    manualBreak: false,
  };

  const items: BlockItem[] = [];
  doc.forEach((node) => {
    if (node.type.name === "page") {
      const isManual = Boolean(node.attrs.manualBreak);
      let firstChild = true;
      node.forEach((child) => {
        items.push({
          node: child,
          startsManualPage: isManual && firstChild,
        });
        firstChild = false;
      });
    } else {
      items.push({ node, startsManualPage: false });
    }
  });

  // Re-merge any paragraphs that were previously split across pages before reflowing.
  const mergedItems: BlockItem[] = [];
  for (const item of items) {
    const prev = mergedItems[mergedItems.length - 1];
    if (
      prev &&
      !item.startsManualPage &&
      prev.node.type.name === "paragraph" &&
      item.node.type.name === "paragraph" &&
      item.node.attrs.splitContinuation === true
    ) {
      mergedItems[mergedItems.length - 1] = {
        ...prev,
        node: prev.node.copy(prev.node.content.append(item.node.content)),
      };
    } else {
      mergedItems.push(item);
    }
  }

  for (const item of mergedItems) {
    if (item.startsManualPage && currentPage.blocks.length > 0) {
      pages.push(currentPage);
      currentPage = {
        pageNumber: pages.length + 1,
        blocks: [],
        usedHeight: 0,
        overflowed: false,
        manualBreak: true,
      };
    }

    let pending: Node | null = item.node;

    while (pending) {
      const height = measure(pending);
      const remainingHeight = geometry.maxHeight - currentPage.usedHeight;

      if (height <= remainingHeight) {
        currentPage.blocks.push(pending);
        currentPage.usedHeight += height;
        pending = null;
        continue;
      }

      const split = splitBlockToFit(pending, remainingHeight);
      if (split) {
        const [firstPart, restPart] = split;
        currentPage.blocks.push(firstPart);
        currentPage.usedHeight += measure(firstPart);
        pages.push(currentPage);
        currentPage = {
          pageNumber: pages.length + 1,
          blocks: [],
          usedHeight: 0,
          overflowed: false,
          manualBreak: false,
        };
        pending = restPart;
        continue;
      }

      if (currentPage.blocks.length > 0) {
        pages.push(currentPage);
        currentPage = {
          pageNumber: pages.length + 1,
          blocks: [],
          usedHeight: 0,
          overflowed: false,
          manualBreak: false,
        };
        continue;
      }

      currentPage.blocks.push(pending);
      currentPage.usedHeight += height;
      currentPage.overflowed = true;
      pending = null;
    }
  }

  if (currentPage.blocks.length > 0 || pages.length === 0) {
    pages.push(currentPage);
  }

  return {
    pages,
    totalPages: pages.length,
  };
}
