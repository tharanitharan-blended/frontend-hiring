
import type { NodeSpec } from "prosemirror-model";

export const videoNode: NodeSpec = {
  group: "block",
  atom: true,
  selectable: true,
  draggable: true,
  attrs: {
    src: { default: "" },
    width: { default: 460 },
    height: { default: 260 },
    align: { default: "center" },
    controls: { default: true },
  },
  parseDOM: [
    {
      tag: "figure[data-type='video']",
      getAttrs(dom) {
        const el = dom as HTMLElement;
        const video = el.querySelector("video");
        return {
          src: video?.getAttribute("src") ?? "",
          width: Number(el.dataset.width) || 460,
          height: Number(el.dataset.height) || 260,
          align: (el.style.textAlign as "left" | "center" | "right") || "center",
          controls: video ? video.hasAttribute("controls") : true,
        };
      },
    },
    {
      tag: "video[src]",
      getAttrs(dom) {
        const video = dom as HTMLVideoElement;
        return {
          src: video.getAttribute("src") ?? "",
          width: video.width || 460,
          height: video.height || 260,
          align: "center",
          controls: video.hasAttribute("controls"),
        };
      },
    },
  ],
  toDOM(node) {
    const { src, width, height, align, controls } = node.attrs;
    const videoAttrs: Record<string, string> = {
      src,
      style: `width: ${width}px; height: ${height}px; max-width: 100%; border-radius: 8px; background: #000; display: inline-block;`,
    };
    if (controls) videoAttrs.controls = "true";
    return [
      "figure",
      {
        "data-type": "video",
        "data-width": String(width),
        "data-height": String(height),
        class: "b-canvas-video",
        style: `text-align: ${align}; margin: 12px 0;`,
      },
      ["video", videoAttrs],
    ];
  },
};
