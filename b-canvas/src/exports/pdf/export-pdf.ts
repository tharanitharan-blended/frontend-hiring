// Exports the paginated document to PDF through a configured rendering backend.
import type { Node, Schema } from "prosemirror-model";
import { exportHtml } from "../html/export-html";

export interface PdfExportBackend {
  renderHtmlToPdf: (html: string) => Promise<Uint8Array | Blob | void>;
}

export async function exportPdf(
  doc: Node,
  schema: Schema,
  backend?: PdfExportBackend,
): Promise<Uint8Array | Blob | void> {
  const html = exportHtml(doc, schema);
  if (backend) {
    return backend.renderHtmlToPdf(html);
  }
  if (typeof window !== "undefined" && typeof window.print === "function") {
    window.print();
  }
}
