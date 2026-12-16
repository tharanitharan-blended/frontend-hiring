// Defines the ProseMirror schema and DOM representation for 3D content references.
import type { NodeSpec } from "prosemirror-model";

export const threeDNode: NodeSpec = {
  group: "block",
  atom: true,
  selectable: true,
  draggable: true,
  attrs: {
    shape: { default: "cube" },
    src: { default: "" },
    modelData: { default: "" },
    label: { default: "3D Object" },
    color: { default: "#c5108d" },
    width: { default: 360 },
    height: { default: 240 },
    align: { default: "center" },
    verticalAlign: { default: "top" },
    rotationX: { default: 22 },
    rotationY: { default: 36 },
  },
  parseDOM: [
    {
      tag: 'figure[data-node-type="three-d"]',
      getAttrs(dom) {
        const el = dom as HTMLElement;
        return {
          shape: el.dataset.shape || "cube",
          src: el.dataset.src || "",
          modelData: el.dataset.modelData || "",
          label: el.dataset.label || "3D Object",
          color: el.dataset.color || "#c5108d",
          width: Number(el.dataset.width) || 360,
          height: Number(el.dataset.height) || 240,
          align: el.dataset.align || "center",
          verticalAlign: el.dataset.valign || "top",
          rotationX: Number(el.dataset.rx) || 22,
          rotationY: Number(el.dataset.ry) || 36,
        };
      },
    },
  ],
  toDOM(node) {
    const {
      shape,
      src,
      modelData,
      label,
      color,
      width,
      height,
      align,
      verticalAlign,
      rotationX,
      rotationY,
    } = node.attrs;

    return [
      "figure",
      {
        class: "b-canvas-media b-canvas-three-d",
        "data-node-type": "three-d",
        "data-shape": String(shape || "cube"),
        "data-src": String(src || ""),
        "data-model-data": String(modelData || ""),
        "data-label": String(label || "3D Object"),
        "data-color": String(color || "#c5108d"),
        "data-width": String(width || 360),
        "data-height": String(height || 240),
        "data-align": String(align || "center"),
        "data-valign": String(verticalAlign || "top"),
        "data-rx": String(rotationX ?? 22),
        "data-ry": String(rotationY ?? 36),
        style: `text-align: ${align || "center"};`,
      },
      [
        "div",
        {
          class: "b-canvas-three-d-box",
          style: `display: inline-flex; flex-direction: column; align-items: center; justify-content: center; width: ${width || 360}px; max-width: 100%; height: ${height || 240}px; border-radius: 8px; border: 1px solid #d0d0d0; background: linear-gradient(180deg, #fafbfe 0%, #f1f4f9 100%); color: #333;`,
        },
        [
          "div",
          { style: `font-weight: 600; font-size: 13px; color: ${color || "#c5108d"};` },
          `◇ ${String(label || "3D Object")} (${String(shape || "cube")})`,
        ],
      ],
    ];
  },
};
