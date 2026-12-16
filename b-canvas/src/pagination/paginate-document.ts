// Reflows document blocks into page nodes using the configured page geometry.
import type { Node } from "prosemirror-model";
import type { PageColumns } from "../pages/create-page";
import { measureBlock } from "./measure-block";
import { splitBlockToFit } from "./split-block";
import type {
  BlockMeasureFn,
  PageGeometry,
  PaginatedPage,
  PaginationResult,
} from "./types";

interface PageSection {
  columns: PageColumns;
  manual: boolean;
  blocks: Node[];
}

function collectSections(doc: Node): PageSection[] {
  const sections: PageSection[] = [];

  doc.forEach((node, _offset, index) => {
    if (node.type.name === "page") {
      const columns: PageColumns = node.attrs.columns === 2 ? 2 : 1;
      const isManual = Boolean(node.attrs.manual) && index > 0;
      const pageBlocks: Node[] = [];
      node.forEach((child) => pageBlocks.push(child));

      if (sections.length === 0 || isManual) {
        sections.push({ columns, manual: isManual, blocks: pageBlocks });
      } else {
        // Keep the latest explicit column setting if pages merge within a section.
        if (columns === 2) {
          sections[sections.length - 1].columns = 2;
        }
        sections[sections.length - 1].blocks.push(...pageBlocks);
      }
    } else {
      if (sections.length === 0) {
        sections.push({ columns: 1, manual: false, blocks: [] });
      }
      sections[sections.length - 1].blocks.push(node);
    }
  });

  return sections;
}

function mergeSplitParagraphs(blocks: Node[]): Node[] {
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
    } else if (block.type.name === "paragraph" && block.attrs.splitContinuation) {
      mergedBlocks.push(
        block.type.create({ ...block.attrs, splitContinuation: false }, block.content),
      );
    } else {
      mergedBlocks.push(block);
    }
  }

  return mergedBlocks;
}

export function paginateDocument(
  doc: Node,
  geometry: PageGeometry,
  measure: BlockMeasureFn = measureBlock,
): PaginationResult {
  const pages: PaginatedPage[] = [];
  const sections = collectSections(doc);

  for (const section of sections) {
    const mergedBlocks = mergeSplitParagraphs(section.blocks);
    let currentPage: PaginatedPage = {
      pageNumber: pages.length + 1,
      blocks: [],
      usedHeight: 0,
      overflowed: false,
      columns: section.columns,
      manual: section.manual,
    };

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
            columns: section.columns,
            manual: false,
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
            columns: section.columns,
            manual: false,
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
  }

  return {
    pages,
    totalPages: pages.length,
  };
}
