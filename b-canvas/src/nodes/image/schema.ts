import type { NodeSpec } from "prosemirror-model";

export const imageNode: NodeSpec = {
  group: "block",
  atom: true,
  selectable: true,
  draggable: true,
  attrs: {
    src: { default: "" },
    alt: { default: "" },
    width: { default: 420 },
    height: { default: 260 },
    align: { default: "center" },
  },
  parseDOM: [
    {
      tag: "figure[data-type='image']",
      getAttrs(dom) {
        const el = dom as HTMLElement;
        const img = el.querySelector("img");
        return {
          src: img?.getAttribute("src") ?? "",
          alt: img?.getAttribute("alt") ?? "",
          width: Number(el.dataset.width) || 420,
          height: Number(el.dataset.height) || 260,
          align: (el.style.textAlign as "left" | "center" | "right") || "center",
        };
      },
    },
    {
      tag: "img[src]",
      getAttrs(dom) {
        const img = dom as HTMLImageElement;
        return {
          src: img.getAttribute("src") ?? "",
          alt: img.getAttribute("alt") ?? "",
          width: img.width || 420,
          height: img.height || 260,
          align: "center",
        };
      },
    },
  ],
  toDOM(node) {
    const { src, alt, width, height, align } = node.attrs;
    return [
      "figure",
      {
        "data-type": "image",
        "data-width": String(width),
        "data-height": String(height),
        class: "b-canvas-image",
        style: `text-align: ${align}; margin: 12px 0;`,
      },
      [
        "img",
        {
          src,
          alt,
          style: `width: ${width}px; height: ${height}px; max-width: 100%; object-fit: contain; display: inline-block; border-radius: 6px;`,
        },
      ],
    ];
  },
};
