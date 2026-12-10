// Defines and derives the state associated with an individual page.
import { DOMSerializer, type Node, type Schema } from "prosemirror-model";
import { paginateDocument } from "../pagination/paginate-document";
import type { BlockMeasureFn, PageGeometry } from "../pagination/types";

export interface PageState {
  id: string;
  pageNumber: number;
  usedHeight: number;
  overflowed: boolean;
  blockCount: number;
  html: string;
}

export function derivePageStates(
  doc: Node,
  schema: Schema,
  geomentry: PageGeometry,
  measure?: BlockMeasureFn,
): PageState[] {
  const serializer = DOMSerializer.fromSchema(schema);
  const { pages } = paginateDocument(doc, geomentry, measure);
  return pages.map((page) => {
    const container = document.createElement("div");
    for (const block of page.blocks) {
      container.appendChild(serializer.serializeNode(block));
    }
    return {
      id: `page-${page.pageNumber}`,
      pageNumber: page.pageNumber,
      usedHeight: page.usedHeight,
      blockCount: page.blocks.length,
      html: container.innerHTML,
      overflowed:page.overflowed
    };
  });
}
