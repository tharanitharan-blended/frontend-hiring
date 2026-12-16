// Public package entry point for framework-independent B-Canvas APIs.
export { bCanvasSchema, createDocument } from "./core/create-document";
export { createEditor } from "./core/create-editor";
export type { BCanvasEditor, CreateEditorOptions } from "./core/types";
export type { Mark as ProseMirrorMark, Node as ProseMirrorNode } from "prosemirror-model";
export type { Command, EditorState, NodeSelection } from "prosemirror-state";

export {
  checkDocumentOverflow,
  reflowOverflow,
  setAlignment,
  setColor,
  setFontFamily,
  setFontSize,
  setHeadingLevel,
  setVerticalAlignment,
  toggleBold,
  toggleItalic,
  toggleStrike,
  toggleUnderline,
} from "./commands/text/index";
export type { OverflowReport } from "./commands/text/overflow";
export { insertImage } from "./commands/image/insert-image";
export { insertVideo } from "./commands/video/insert-video";
export { insertThreeD } from "./commands/three-d/insert-three-d";
export { undo, redo } from "prosemirror-history";

export type {
  HeadingLevel,
  TextAlignment,
  VerticalAlignment,
} from "./nodes/text/types";
export type { ImageNodeAttrs } from "./nodes/image/types";
export type { VideoNodeAttrs } from "./nodes/video/types";
export type { ThreeDNodeAttrs, ThreeDShape } from "./nodes/three-d/types";
export { extractYouTubeId } from "./nodes/video/schema";
export { parseObjMesh, renderThreeDScene } from "./nodes/three-d/renderer";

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
export { getIndexPath } from "./indexing/get-index-path";
export type { IndexEntry, IndexPath, IndexStrategy } from "./indexing/types";

export {
  addPage,
  createPage,
  findActivePageIndex,
  setPageLayout,
} from "./pages/create-page";
export type { PageAttrs, PageColumns } from "./pages/create-page";
export { getPage } from "./pages/get-page";
export type { PageLookupResult } from "./pages/get-page";
export { derivePageStates } from "./pages/page-state";
export type { PageState } from "./pages/page-state";

export { exportHtml } from "./exports/html/export-html";
export { exportDocument } from "./exports/json/export-document";
export { exportPdf } from "./exports/pdf/export-pdf";
export type { PdfExportBackend } from "./exports/pdf/export-pdf";
export { exportText } from "./exports/text/export-text";
