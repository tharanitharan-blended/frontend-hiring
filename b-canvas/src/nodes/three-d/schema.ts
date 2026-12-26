
import type { NodeSpec } from "prosemirror-model";

export const model3dNode: NodeSpec = {
  group: "block",
  atom: true,

  attrs: {
    src: { default: "" },
    alt: { default: "3D Model" },
    width: { default: 500 },
    height: { default: 350 },
  },

  parseDOM: [
    {
      tag: "model-viewer[data-model3d]",
      getAttrs(dom) {
        const element = dom as HTMLElement;

        return {
          src: element.getAttribute("src") || "",
          alt: element.getAttribute("alt") || "3D Model",
          width: Number(element.getAttribute("width")) || 500,
          height: Number(element.getAttribute("height")) || 350,
        };
      },
    },
  ],

  toDOM(node) {
    return [
      "model-viewer",
      {
        "data-model3d": "true",
        src: node.attrs.src,
        alt: node.attrs.alt,
        width: node.attrs.width,
        height: node.attrs.height,
        style: `width:${node.attrs.width}px;height:${node.attrs.height}px;`,
        "camera-controls": "",
        "auto-rotate": "",
        "shadow-intensity": "1",
      },
    ];
  },
};
