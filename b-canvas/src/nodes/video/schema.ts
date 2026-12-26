// Defines the ProseMirror schema and DOM representation for video content.

import type { NodeSpec } from "prosemirror-model";

export const videoNode: NodeSpec = {
  group: "block",
  atom: true,
  attrs: {
    src: { default: "" },
    width: { default: 500 },
    height: { default: 300 },
  },

  parseDOM: [
    {
      tag: "video[src]",
      getAttrs(dom) {
        const element = dom as HTMLVideoElement;

        return {
          src: element.getAttribute("src") || "",
          width: Number(element.getAttribute("width")) || 500,
          height: Number(element.getAttribute("height")) || 300,
        };
      },
    },
  ],

  toDOM(node) {
    return [
      "video",
      {
        src: node.attrs.src,
        width: node.attrs.width,
        height: node.attrs.height,
        controls: "true",
      },
    ];
  },
};
