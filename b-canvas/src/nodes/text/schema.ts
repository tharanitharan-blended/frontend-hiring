
import type { MarkSpec, NodeSpec } from "prosemirror-model";

export const textNode: NodeSpec = {
  group: "block",
  content: "inline*",
  attrs: {
    align: { default: "left" },
    level: { default: 0 },
    splitContinuation: { default: false },
  },
  parseDOM: [
    {
      tag: "p",
      getAttrs(dom) {
        const el = dom as HTMLElement;
        const rawAlign = el.style.textAlign;
        const align =
          rawAlign === "left" ||
            rawAlign === "center" ||
            rawAlign === "right" ||
            rawAlign === "justify"
            ? rawAlign
            : "left";
        const splitContinuation = el.dataset.split === "true";
        const level = Number(el.dataset.level) || 0;
        return { align, level, splitContinuation };
      },
    },
    {
      tag: "h1",
      getAttrs(dom) {
        const el = dom as HTMLElement;
        return { align: el.style.textAlign || "left", level: 1, splitContinuation: false };
      },
    },
    {
      tag: "h2",
      getAttrs(dom) {
        const el = dom as HTMLElement;
        return { align: el.style.textAlign || "left", level: 2, splitContinuation: false };
      },
    },
    {
      tag: "h3",
      getAttrs(dom) {
        const el = dom as HTMLElement;
        return { align: el.style.textAlign || "left", level: 3, splitContinuation: false };
      },
    },
  ],
  toDOM(node) {
    const level = Number(node.attrs.level) || 0;
    const tag = level === 1 ? "h1" : level === 2 ? "h2" : level === 3 ? "h3" : "p";
    const attrs: Record<string, string> = {
      style: `text-align: ${node.attrs.align}`,
    };
    if (level > 0) attrs["data-level"] = String(level);
    if (node.attrs.splitContinuation) attrs["data-split"] = "true";
    return [tag, attrs, 0];
  },
};

export const textColorMark: MarkSpec = {
  attrs: { color: { default: "#000000" } },
  parseDOM: [
    {
      tag: "span[data-color]",
      getAttrs(dom) {
        const color = (dom as HTMLElement).style.color || (dom as HTMLElement).dataset.color;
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
    return ["span", { "data-color": mark.attrs.color, style: `color: ${mark.attrs.color}` }, 0];
  },
};

export const boldMark: MarkSpec = {
  parseDOM: [{ tag: "strong" }, { tag: "b" }],
  toDOM() {
    return ["strong", 0];
  },
};

export const italicMark: MarkSpec = {
  parseDOM: [{ tag: "em" }, { tag: "i" }],
  toDOM() {
    return ["em", 0];
  },
};

export const underlineMark: MarkSpec = {
  parseDOM: [{ tag: "u" }],
  toDOM() {
    return ["u", 0];
  },
};

export const strikeMark: MarkSpec = {
  parseDOM: [{ tag: "s" }, { tag: "del" }],
  toDOM() {
    return ["s", 0];
  },
};

export const fontSizeMark: MarkSpec = {
  attrs: { size: { default: 16 } },
  parseDOM: [
    {
      tag: "span[data-font-size]",
      getAttrs(dom) {
        const size = Number((dom as HTMLElement).dataset.fontSize);
        return size ? { size } : false;
      },
    },
  ],
  toDOM(mark) {
    return [
      "span",
      { "data-font-size": String(mark.attrs.size), style: `font-size: ${mark.attrs.size}px` },
      0,
    ];
  },
};

export const fontFamilyMark: MarkSpec = {
  attrs: { family: { default: "DM Sans" } },
  parseDOM: [
    {
      tag: "span[data-font-family]",
      getAttrs(dom) {
        const family = (dom as HTMLElement).dataset.fontFamily;
        return family ? { family } : false;
      },
    },
  ],
  toDOM(mark) {
    return [
      "span",
      {
        "data-font-family": mark.attrs.family,
        style: `font-family: '${mark.attrs.family}', sans-serif`,
      },
      0,
    ];
  },
};
