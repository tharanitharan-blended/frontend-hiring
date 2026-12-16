// Shared types used by the pagination engine and its measurement strategies.
import type { Node } from "prosemirror-model";
import type { PageColumns } from "../pages/create-page";

// Standard A4 dimensions at 96 DPI (210mm x 297mm)
export const A4_PAGE_WIDTH = 794;
export const A4_PAGE_HEIGHT = 1123;

export interface PageGeometry {
  maxHeight: number;
}

export type BlockMeasureFn = (node: Node) => number;

export interface PaginatedPage {
  pageNumber: number;
  blocks: Node[];
  usedHeight: number;
  overflowed: boolean;
  columns?: PageColumns;
  manual?: boolean;
}

export interface PaginationResult {
  pages: PaginatedPage[];
  totalPages: number;
}
