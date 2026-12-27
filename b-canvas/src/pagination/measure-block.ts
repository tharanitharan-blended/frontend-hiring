
import type { Node } from "prosemirror-model";

export const DEFAULT_LINE_HEIGHT = 24;
export const DEFAULT_CHARS_PER_LINE = 80;
const MEDIA_VERTICAL_MARGIN = 24;

export function measureBlock(
  node: Node,
  lineHeight = DEFAULT_LINE_HEIGHT,
  charsPerLine = DEFAULT_CHARS_PER_LINE,
): number {
  if (
    node.type.name === "image" ||
    node.type.name === "video" ||
    node.type.name === "model3d"
  ) {
    const height = Number(node.attrs.height) || 260;
    return height + MEDIA_VERTICAL_MARGIN;
  }

  const level = Number(node.attrs.level) || 0;
  const effectiveLineHeight =
    level === 1 ? 40 : level === 2 ? 32 : level === 3 ? 28 : lineHeight;

  const textLength = node.textContent.length;
  const lines = Math.max(1, Math.ceil(textLength / charsPerLine));
  return lines * effectiveLineHeight;
}
