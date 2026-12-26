// Defines the ProseMirror schema and DOM representation for text content.
import type { MarkSpec, NodeSpec } from "prosemirror-model";

export const textNode: NodeSpec = {
  group: "block",
  content: "inline*", //defines that the node can  have to many inline blocs like word paragrapg
  parseDOM: [
    {
      tag: "p",
      getAttrs(dom) {
        const el = dom as HTMLElement;
        const align = el.style.textAlign === "right"
          ? "left"
          : el.style.textAlign || "left";
        const splitContinuation = el.dataset.split === "true";
        return { align, splitContinuation };
      },
    },
  ], //defines that how this tage must be painted in the browser and stored in dom and how dom must recogonize it like if we page a p tag content that will be took as a text node  by the porsemirror
  toDOM(node) {
    const attrs: Record<string, string> = {
      style: `text-align: ${node.attrs.align}`,
    };
    if (node.attrs.splitContinuation) {
      attrs["data-split"] = "true";
    }
    return ["p", attrs, 0];
  },
  attrs: {
    align: {
      default: "left",
    },
    splitContinuation: {
      default: false,
    },
  },
};
export const textColorMark: MarkSpec = {
  attrs: {
    color: { default: "#000000" },
  },
  parseDOM:[
    {
      tag:"span[style]",
      getAttrs(dom){
        const color=(dom as HTMLElement).style.color;
        return color?{color}:false;
      },
    },
  ],
  toDOM(mark){
    return ["span",{style:`color:${mark.attrs.color}`},0];
  },
};


export const boldMark: MarkSpec = {
  parseDOM: [
    { tag: "strong" },
    { tag: "b" },
  ],
  toDOM() {
    return ["strong", 0];
  },
};

export const italicMark: MarkSpec = {
  parseDOM: [
    { tag: "em" },
    { tag: "i" },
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
      getAttrs: (value) =>
        value === "underline" ? null : false,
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
      getAttrs: (value) =>
        value === "line-through" ? null : false,
    },
  ],
  toDOM() {
    return ["s", 0];
  },
};

