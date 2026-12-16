// Exports the B-Canvas document as HTML.
import { DOMSerializer, type Node, type Schema } from "prosemirror-model";

export function exportHtml(doc: Node, schema: Schema): string {
  const serializer = DOMSerializer.fromSchema(schema);
  const container = document.createElement("div");
  container.appendChild(serializer.serializeFragment(doc.content));
  return container.innerHTML;
}
