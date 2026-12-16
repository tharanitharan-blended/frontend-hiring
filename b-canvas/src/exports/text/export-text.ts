// Exports document text while preserving page and block structure.
import type { Node } from "prosemirror-model";

export function exportText(doc: Node): string {
  const pages: string[] = [];
  doc.forEach((page) => {
    const blocks: string[] = [];
    page.forEach((block) => {
      if (block.isTextblock) {
        blocks.push(block.textContent);
      } else if (block.attrs?.alt || block.attrs?.title || block.attrs?.label) {
        blocks.push(String(block.attrs.alt || block.attrs.title || block.attrs.label));
      }
    });
    pages.push(blocks.join("\n"));
  });
  return pages.join("\n\n---\n\n");
}
