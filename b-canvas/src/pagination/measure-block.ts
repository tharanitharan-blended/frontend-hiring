// Measures or estimates a document block's layout size for pagination.
import type { Node } from "prosemirror-model";

export const DEFAULT_LINE_HEIGHT = 24;
export const DEFAULT_CHARS_PER_LINE = 80;
export const DEFAULT_MEDIA_HEIGHT = 260;

const HEADING_LINE_HEIGHTS: Record<number, number> = {
  1: 36,
  2: 28,
  3: 24,
};

export function measureBlock(
  node: Node,
  lineHeight = DEFAULT_LINE_HEIGHT,
  charsPerLine = DEFAULT_CHARS_PER_LINE,
): number {
  if (
    node.type.name === "image" ||
    node.type.name === "video" ||
    node.type.name === "threeD"
  ) {
    const height = Number(node.attrs.height);
    return Number.isFinite(height) && height > 0 ? height : DEFAULT_MEDIA_HEIGHT;
  }

  const level = Number(node.attrs.level || 0);
  const effectiveLineHeight = HEADING_LINE_HEIGHTS[level] ?? lineHeight;
  const textLength = node.textContent.length;
  const lines = Math.max(1, Math.ceil(textLength / charsPerLine));
  return lines * effectiveLineHeight;
}
