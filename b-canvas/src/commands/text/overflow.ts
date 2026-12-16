// Provides helpers and commands for checking and handling overflowing page content.
import type { Node } from "prosemirror-model";
import type { Command } from "prosemirror-state";
import { createPage } from "../../pages/create-page";
import { paginateDocument } from "../../pagination/paginate-document";
import type { BlockMeasureFn, PageGeometry } from "../../pagination/types";

export interface OverflowReport {
  hasOverflow: boolean;
  overflowedPages: number[];
  totalPages: number;
}

export function checkDocumentOverflow(
  doc: Node,
  geometry: PageGeometry,
  measure?: BlockMeasureFn,
): OverflowReport {
  const result = paginateDocument(doc, geometry, measure);
  const overflowedPages = result.pages
    .filter((page) => page.overflowed)
    .map((page) => page.pageNumber);

  return {
    hasOverflow: overflowedPages.length > 0,
    overflowedPages,
    totalPages: result.totalPages,
  };
}

export function reflowOverflow(
  geometry: PageGeometry,
  measure?: BlockMeasureFn,
): Command {
  return (state, dispatch) => {
    const { pages } = paginateDocument(state.doc, geometry, measure);
    const pageNodes = pages.map((page) =>
      createPage(state.schema, page.blocks, {
        columns: page.columns ?? 1,
        manual: page.manual ?? false,
      }),
    );

    if (dispatch) {
      const tr = state.tr.replaceWith(0, state.doc.content.size, pageNodes);
      dispatch(tr);
    }
    return true;
  };
}
