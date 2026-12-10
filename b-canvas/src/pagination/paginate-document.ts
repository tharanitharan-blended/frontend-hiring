// Reflows document blocks into page nodes using the configured page geometry.
import type { Node } from "prosemirror-model";
import { measureBlock } from "./measure-block";
import type {
  BlockMeasureFn,
  PageGeometry,
  PaginatedPage,
  PaginationResult,
} from "./types";
import { splitBlockToFit } from "./split-block";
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
  };
  const blocks: Node[] = [];
  doc.forEach((node) => {
    if (node.type.name === "page") {
      node.forEach((child) => blocks.push(child));
    } else {
      blocks.push(node);
    }
  });

  // Re-merge any paragraphs that were previously split across pages before reflowing.
  const mergedBlocks: Node[] = [];
  for (const block of blocks) {
    const prev = mergedBlocks[mergedBlocks.length - 1];
    if (
      prev &&
      prev.type.name === "paragraph" &&
      block.type.name === "paragraph" &&
      block.attrs.splitContinuation === true
    ) {
      mergedBlocks[mergedBlocks.length - 1] = prev.copy(
        prev.content.append(block.content),
      );
    } else {
      mergedBlocks.push(block);
    }
  }

  for (const block of mergedBlocks) {
    let pending: Node | null = block;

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
