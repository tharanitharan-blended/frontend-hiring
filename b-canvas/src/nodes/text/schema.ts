// Defines the ProseMirror schema and DOM representation for text content.
import type { MarkSpec, NodeSpec } from "prosemirror-model";
import type { HeadingLevel, TextAlignment, VerticalAlignment } from "./types";

const VALID_ALIGNS = new Set<TextAlignment>(["left", "center", "right", "justify"]);
const VALID_VALIGNS = new Set<VerticalAlignment>(["top", "middle", "bottom"]);

function parseParagraphAttrs(dom: Node | string, level: HeadingLevel) {
  const el = dom as HTMLElement;
  const rawAlign = el.style?.textAlign as TextAlignment | undefined;
  const align: TextAlignment =
    rawAlign && VALID_ALIGNS.has(rawAlign) ? rawAlign : "left";

  const rawValign = el.dataset?.valign as VerticalAlignment | undefined;
  const verticalAlign: VerticalAlignment =
    rawValign && VALID_VALIGNS.has(rawValign) ? rawValign : "top";

  const splitContinuation = el.dataset?.split === "true";
  return { align, verticalAlign, splitContinuation, level };
}

export const textNode: NodeSpec = {
  group: "block",
  content: "inline*",
  attrs: {
    align: { default: "left" },
    verticalAlign: { default: "top" },
    level: { default: 0 },
    splitContinuation: { default: false },
  },
  parseDOM: [
    { tag: "p", getAttrs: (dom) => parseParagraphAttrs(dom, 0) },
    { tag: "h1", getAttrs: (dom) => parseParagraphAttrs(dom, 1) },
    { tag: "h2", getAttrs: (dom) => parseParagraphAttrs(dom, 2) },
    { tag: "h3", getAttrs: (dom) => parseParagraphAttrs(dom, 3) },
  ],
  toDOM(node) {
    const level = Number(node.attrs.level || 0);
    const tag = level === 1 ? "h1" : level === 2 ? "h2" : level === 3 ? "h3" : "p";

    const attrs: Record<string, string> = {
      style: `text-align: ${node.attrs.align}`,
    };
    if (node.attrs.splitContinuation) {
      attrs["data-split"] = "true";
    }
    if (node.attrs.verticalAlign && node.attrs.verticalAlign !== "top") {
      attrs["data-valign"] = String(node.attrs.verticalAlign);
    }
    return [tag, attrs, 0];
  },
};

export const textColorMark: MarkSpec = {
  attrs: {
    color: { default: "#000000" },
  },
  parseDOM: [
    {
      tag: "span[data-text-color]",
      getAttrs(dom) {
        const color = (dom as HTMLElement).style.color;
        return color ? { color } : false;
      },
    },
    {
      tag: "span[style]",
      getAttrs(dom) {
        const color = (dom as HTMLElement).style.color;
        return color ? { color } : false;
      },
    },
  ],
  toDOM(mark) {
    return ["span", { "data-text-color": "true", style: `color: ${mark.attrs.color}` }, 0];
  },
};

export const boldMark: MarkSpec = {
  parseDOM: [
    { tag: "strong" },
    { tag: "b" },
    {
      style: "font-weight",
      getAttrs: (value) => /^(bold(er)?|[5-9]\d{2,})$/.test(String(value)) && null,
    },
  ],
  toDOM() {
    return ["strong", 0];
  },
};

export const italicMark: MarkSpec = {
  parseDOM: [
    { tag: "em" },
    { tag: "i" },
    { style: "font-style=italic" },
  ],
  toDOM() {
    return ["em", 0];
  },
};

export const underlineMark: MarkSpec = {
  parseDOM: [
    { tag: "u" },
    {
      style: "text-decoration",
      getAttrs: (value) => String(value).includes("underline") && null,
    },
  ],
  toDOM() {
    return ["u", 0];
  },
};

export const strikeMark: MarkSpec = {
  parseDOM: [
    { tag: "s" },
    { tag: "del" },
    {
      style: "text-decoration",
      getAttrs: (value) => String(value).includes("line-through") && null,
    },
  ],
  toDOM() {
    return ["s", 0];
  },
};

export const fontFamilyMark: MarkSpec = {
  attrs: {
    fontFamily: { default: "DM Sans" },
  },
  parseDOM: [
    {
      tag: "span[data-font-family]",
      getAttrs(dom) {
        const el = dom as HTMLElement;
        const fontFamily = el.dataset.fontFamily || el.style.fontFamily;
        return fontFamily ? { fontFamily: fontFamily.replace(/['"]/g, "") } : false;
      },
    },
  ],
  toDOM(mark) {
    const family = String(mark.attrs.fontFamily || "DM Sans");
    return [
      "span",
      { "data-font-family": family, style: `font-family: "${family}", sans-serif` },
      0,
    ];
  },
};

export const fontSizeMark: MarkSpec = {
  attrs: {
    fontSize: { default: 12 },
  },
  parseDOM: [
    {
      tag: "span[data-font-size]",
      getAttrs(dom) {
        const el = dom as HTMLElement;
        const parsed = parseFloat(el.dataset.fontSize || el.style.fontSize);
        return Number.isFinite(parsed) && parsed > 0 ? { fontSize: parsed } : false;
      },
    },
  ],
  toDOM(mark) {
    const size = Number(mark.attrs.fontSize || 12);
    return [
      "span",
      { "data-font-size": String(size), style: `font-size: ${size}px` },
      0,
    ];
  },
};
