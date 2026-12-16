// Looks up a page in a document by its 1-based page number or page id ("page-1").
import type { Node } from "prosemirror-model";

export interface PageLookupResult {
  pageNumber: number;
  index: number;
  pos: number;
  node: Node;
}

export function getPage(
  doc: Node,
  pageIdentifier: number | string,
): PageLookupResult | null {
  const pageNumber =
    typeof pageIdentifier === "number"
      ? pageIdentifier
      : Number(String(pageIdentifier).replace(/^page-/, ""));

  if (!Number.isInteger(pageNumber) || pageNumber < 1) {
    return null;
  }

  const index = pageNumber - 1;
  if (index >= doc.childCount) {
    return null;
  }

  let pos = 0;
  for (let i = 0; i < index; i++) {
    pos += doc.child(i).nodeSize;
  }

  return {
    pageNumber,
    index,
    pos,
    node: doc.child(index),
  };
}
