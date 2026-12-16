// Defines the ProseMirror schema and DOM representation for video content.
import type { NodeSpec } from "prosemirror-model";

export function extractYouTubeId(url: string): string | null {
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/,
  );
  return match ? match[1] : null;
}

export const videoNode: NodeSpec = {
  group: "block",
  atom: true,
  selectable: true,
  draggable: true,
  attrs: {
    src: { default: "" },
    poster: { default: "" },
    title: { default: "" },
    width: { default: 450 },
    height: { default: 300 },
    align: { default: "center" },
    verticalAlign: { default: "top" },
    controls: { default: true },
  },
  parseDOM: [
    {
      tag: 'figure[data-node-type="video"]',
      getAttrs(dom) {
        const el = dom as HTMLElement;
        const video = el.querySelector("video");
        return {
          src: el.dataset.src || video?.getAttribute("src") || "",
          poster: el.dataset.poster || video?.getAttribute("poster") || "",
          title: el.dataset.title || "",
          width: Number(el.dataset.width) || 450,
          height: Number(el.dataset.height) || 300,
          align: el.dataset.align || "center",
          verticalAlign: el.dataset.valign || "top",
          controls: el.dataset.controls !== "false",
        };
      },
    },
    {
      tag: "video[src]",
      getAttrs(dom) {
        const el = dom as HTMLVideoElement;
        return {
          src: el.getAttribute("src") || "",
          poster: el.getAttribute("poster") || "",
          controls: el.hasAttribute("controls"),
        };
      },
    },
  ],
  toDOM(node) {
    const { src, poster, title, width, height, align, verticalAlign, controls } =
      node.attrs;
    const ytId = extractYouTubeId(String(src || ""));
    const figureAttrs: Record<string, string> = {
      class: "b-canvas-media b-canvas-video",
      "data-node-type": "video",
      "data-src": String(src || ""),
      "data-poster": String(poster || ""),
      "data-title": String(title || ""),
      "data-align": String(align || "center"),
      "data-valign": String(verticalAlign || "top"),
      "data-width": String(width || 450),
      "data-height": String(height || 300),
      "data-controls": String(controls !== false),
      style: `text-align: ${align || "center"};`,
    };

    if (ytId) {
      const thumbUrl = poster || `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
      return [
        "figure",
        figureAttrs,
        [
          "div",
          {
            class: "b-canvas-video-preview",
            style: `display: inline-flex; position: relative; width: ${width || 450}px; max-width: 100%; height: ${height || 300}px; border-radius: 10px; overflow: hidden; background: #111; align-items: center; justify-content: center;`,
          },
          [
            "img",
            {
              src: thumbUrl,
              alt: String(title || "Video"),
              style: "width: 100%; height: 100%; object-fit: cover;",
            },
          ],
          [
            "span",
            {
              class: "b-canvas-video-badge",
              style:
                "position: absolute; width: 46px; height: 32px; border-radius: 8px; background: #ff0000; color: #fff; display: inline-flex; align-items: center; justify-content: center; font-size: 14px;",
            },
            "▶",
          ],
        ],
      ];
    }

    const videoAttrs: Record<string, string> = {
      src: String(src || ""),
      style: `width: ${width || 450}px; max-width: 100%; height: ${height || 300}px; border-radius: 10px; background: #000; display: inline-block;`,
    };
    if (poster) videoAttrs.poster = String(poster);
    if (controls !== false) videoAttrs.controls = "true";

    return ["figure", figureAttrs, ["video", videoAttrs]];
  },
};
