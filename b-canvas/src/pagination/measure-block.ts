// Measures or estimates a document block's layout size for pagination.
import type {Node} from "prosemirror-model";
export const DEFAULT_LINE_HEIGHT = 24;
export const DEFAULT_CHARS_PER_LINE = 80;
export function measureBlock(
    node:Node,
    lineHeight=DEFAULT_LINE_HEIGHT, // this is a fallback must call this function with actual lineheight and charsPerLine
    charsPerLine=DEFAULT_CHARS_PER_LINE
):number{
   const textLength=node.textContent.length;
   const lines=Math.max(1,Math.ceil(textLength/charsPerLine));
    return lines * lineHeight;
}
//kindly refer this for calculation refrence  how the calculation is done
// Suppose lineHeight = 24 and charsPerLine = 80:

// Empty paragraph ("", 0 characters)

// textLength = 0
// Math.ceil(0 / 80) → 0
// Math.max(1, 0) → 1 line (even an empty <p> takes 1 line of space)
// 1 * 24 = 24px

// Short paragraph ("Hello world", 11 characters)

// textLength = 11
// 11 / 80 = 0.1375 → Math.ceil(0.1375) = 1 line (Math.ceil rounds UP because 11 chars still occupy 1 line)
// Math.max(1, 1) → 1 line
// 1 * 24 = 24px

// Long paragraph (200 characters)

// textLength = 200
// 200 / 80 = 2.5 → Math.ceil(2.5) = 3 lines (160 chars fill 2 lines, and the remaining 40 chars wrap onto a 3rd line)
// Math.max(1, 3) → 3 lines
// 3 * 24 = 72px
