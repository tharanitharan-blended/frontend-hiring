// Public package entry point for framework-independent B-Canvas APIs.
export { bCanvasSchema, createDocument } from "./core/create-document";
export { createEditor } from "./core/create-editor";
export type { BCanvasEditor, CreateEditorOptions } from "./core/types";
export { setAlignment, setColor } from "./commands/text/index";
export { undo, redo } from "prosemirror-history";
export type { TextAlignment } from "./nodes/text/types";
export { measureBlock } from "./pagination/measure-block";
export { paginateDocument } from "./pagination/paginate-document";
export { A4_PAGE_HEIGHT, A4_PAGE_WIDTH } from "./pagination/types";
export type {
  BlockMeasureFn,
  PageGeometry,
  PaginatedPage,
  PaginationResult,
} from "./pagination/types";
export { createCachedMeasure } from "./pagination/createCachedMeasure";
export { assignIndexes } from "./indexing/assign-indexes";
export { defaultIndexStrategy } from "./indexing/default-index-strategy";
export { formatIndexPath } from "./indexing/format-index-path";
export type { IndexEntry, IndexPath, IndexStrategy } from "./indexing/types";
export { derivePageStates } from "./pages/page-state";
export type { PageState } from "./pages/page-state";
