// Defines the ProseMirror schema and DOM representation for image content.
import type { NodeSpec } from "prosemirror-model";

export const imageNode: NodeSpec = {
  group: "block",
  atom: true,
  selectable: true,
  draggable: true,
  attrs: {
    src: { default: "" },
    alt: { default: "" },
    width: { default: 392 },
    height: { default: 277 },
    align: { default: "center" },
    verticalAlign: { default: "top" },
    caption: { default: "" },
  },
  parseDOM: [
    {
      tag: 'figure[data-node-type="image"]',
      getAttrs(dom) {
        const el = dom as HTMLElement;
        const img = el.querySelector("img");
        return {
          src: img?.getAttribute("src") || el.dataset.src || "",
          alt: img?.getAttribute("alt") || "",
          width: Number(el.dataset.width) || 392,
          height: Number(el.dataset.height) || 277,
          align: el.dataset.align || "center",
          verticalAlign: el.dataset.valign || "top",
          caption: el.querySelector("figcaption")?.textContent || "",
        };
      },
    },
    {
      tag: "img[src]",
      getAttrs(dom) {
        const el = dom as HTMLImageElement;
        return {
          src: el.getAttribute("src") || "",
          alt: el.getAttribute("alt") || "",
          width: Number(el.getAttribute("width")) || 392,
          height: Number(el.getAttribute("height")) || 277,
        };
      },
    },
  ],
  toDOM(node) {
    const { src, alt, width, height, align, verticalAlign, caption } = node.attrs;
    const figureAttrs: Record<string, string> = {
      class: "b-canvas-media b-canvas-image",
      "data-node-type": "image",
      "data-align": String(align || "center"),
      "data-valign": String(verticalAlign || "top"),
      "data-width": String(width || 392),
      "data-height": String(height || 277),
      style: `text-align: ${align || "center"};`,
    };

    const imgAttrs: Record<string, string> = {
      src: String(src || ""),
      alt: String(alt || ""),
      style: `width: ${width || 392}px; max-width: 100%; height: ${height || 277}px; object-fit: contain; display: inline-block;`,
    };

    if (caption) {
      return ["figure", figureAttrs, ["img", imgAttrs], ["figcaption", String(caption)]];
    }
    return ["figure", figureAttrs, ["img", imgAttrs]];
  },
};
