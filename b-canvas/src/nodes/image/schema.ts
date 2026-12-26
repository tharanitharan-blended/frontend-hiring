// Defines the ProseMirror schema and DOM representation for image content.

import type { NodeSpec } from "prosemirror-model";

export const imageNode: NodeSpec = {
  inline: false,
  group: "block",
  atom: true,
  attrs: {
    src: { default: "" },
    alt: { default: "" },
    width: { default: 300 },
    height: { default: 200 },
  },
  parseDOM: [
    {
      tag: "img[src]",
      getAttrs(dom) {
        const element = dom as HTMLImageElement;

        return {
          src: element.getAttribute("src") || "",
          alt: element.getAttribute("alt") || "",
          width: element.getAttribute("width")
            ? Number(element.getAttribute("width"))
            : 300,
          height: element.getAttribute("height")
            ? Number(element.getAttribute("height"))
            : 200,
        };
      },
    },
  ],
  toDOM(node) {
    return [
      "img",
      {
        src: node.attrs.src,
        alt: node.attrs.alt,
        width: node.attrs.width,
        height: node.attrs.height,
      },
    ];
  },
};
