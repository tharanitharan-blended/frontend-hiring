// Serializes the B-Canvas document model to its portable JSON representation.
import type { Node } from "prosemirror-model";

export function exportDocument(doc: Node): Record<string, unknown> {
  return doc.toJSON() as Record<string, unknown>;
}
