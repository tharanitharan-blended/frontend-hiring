
import type { NodeSpec } from "prosemirror-model";

export const model3dNode: NodeSpec = {
  group: "block",
  atom: true,
  selectable: true,
  draggable: true,
  attrs: {
    src: { default: "" },
    name: { default: "3D Object" },
    shape: { default: "cube" },
    color: { default: "#4f46e5" },
    width: { default: 420 },
    height: { default: 260 },
    align: { default: "center" },
  },
  parseDOM: [
    {
      tag: "div[data-type='model3d']",
      getAttrs(dom) {
        const el = dom as HTMLElement;
        return {
          src: el.dataset.src ?? "",
          name: el.dataset.name ?? "3D Object",
          shape: el.dataset.shape ?? "cube",
          color: el.dataset.color ?? "#4f46e5",
          width: Number(el.dataset.width) || 420,
          height: Number(el.dataset.height) || 260,
          align: (el.dataset.align as "left" | "center" | "right") || "center",
        };
      },
    },
  ],
  toDOM(node) {
    const { src, name, shape, color, width, height, align } = node.attrs;
    return [
      "div",
      {
        "data-type": "model3d",
        "data-src": src,
        "data-name": name,
        "data-shape": shape,
        "data-color": color,
        "data-width": String(width),
        "data-height": String(height),
        "data-align": align,
        class: "b-canvas-model3d",
        style: `width: ${width}px; height: ${height}px; max-width: 100%;`,
      },
      `3D Object: ${name}`,
    ];
  },
};
