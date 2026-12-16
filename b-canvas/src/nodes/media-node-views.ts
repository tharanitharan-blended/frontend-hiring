// ProseMirror NodeViews for interactive image, video, and 3D media nodes.
import type { Node } from "prosemirror-model";
import type { EditorView, NodeView } from "prosemirror-view";
import { renderThreeDScene } from "./three-d/renderer";
import type { ThreeDShape } from "./three-d/types";
import { extractYouTubeId } from "./video/schema";

function applyFigureAlignment(figure: HTMLElement, node: Node) {
  figure.style.textAlign = String(node.attrs.align || "center");
  figure.dataset.align = String(node.attrs.align || "center");
  figure.dataset.valign = String(node.attrs.verticalAlign || "top");
}

export function createVideoNodeView(
  initialNode: Node,
): NodeView {
  let currentNode = initialNode;
  const dom = document.createElement("figure");
  dom.className = "b-canvas-media b-canvas-video";
  dom.contentEditable = "false";

  const render = () => {
    dom.innerHTML = "";
    applyFigureAlignment(dom, currentNode);

    const src = String(currentNode.attrs.src || "");
    const width = Number(currentNode.attrs.width) || 450;
    const height = Number(currentNode.attrs.height) || 300;
    const poster = String(currentNode.attrs.poster || "");
    const controls = currentNode.attrs.controls !== false;
    const ytId = extractYouTubeId(src);

    if (ytId) {
      const iframe = document.createElement("iframe");
      iframe.src = `https://www.youtube.com/embed/${ytId}`;
      iframe.title = String(currentNode.attrs.title || "Embedded video");
      iframe.allow =
        "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      iframe.allowFullscreen = true;
      iframe.style.width = `${width}px`;
      iframe.style.maxWidth = "100%";
      iframe.style.height = `${height}px`;
      iframe.style.border = "0";
      iframe.style.borderRadius = "10px";
      iframe.style.display = "inline-block";
      dom.appendChild(iframe);
      return;
    }

    const video = document.createElement("video");
    video.src = src;
    if (poster) video.poster = poster;
    video.controls = controls;
    video.style.width = `${width}px`;
    video.style.maxWidth = "100%";
    video.style.height = `${height}px`;
    video.style.borderRadius = "10px";
    video.style.backgroundColor = "#000";
    video.style.display = "inline-block";
    dom.appendChild(video);
  };

  render();

  return {
    dom,
    update(nextNode) {
      if (nextNode.type !== currentNode.type) return false;
      currentNode = nextNode;
      render();
      return true;
    },
    stopEvent(event) {
      return event.target instanceof HTMLVideoElement || event.target instanceof HTMLIFrameElement;
    },
  };
}

export function createThreeDNodeView(
  initialNode: Node,
  view: EditorView,
  getPos: () => number | undefined,
): NodeView {
  let currentNode = initialNode;
  let rx = Number(initialNode.attrs.rotationX ?? 22);
  let ry = Number(initialNode.attrs.rotationY ?? 36);
  let zoom = 1;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  const dom = document.createElement("figure");
  dom.className = "b-canvas-media b-canvas-three-d";
  dom.contentEditable = "false";

  const wrapper = document.createElement("div");
  wrapper.className = "b-canvas-three-d-viewport";
  wrapper.style.position = "relative";
  wrapper.style.display = "inline-block";
  wrapper.style.borderRadius = "8px";
  wrapper.style.border = "1px solid #d0d0d0";
  wrapper.style.overflow = "hidden";
  wrapper.style.background = "#f7f9fc";
  wrapper.style.maxWidth = "100%";
  wrapper.style.cursor = "grab";

  const canvas = document.createElement("canvas");
  canvas.style.display = "block";
  canvas.style.maxWidth = "100%";

  const toolbar = document.createElement("div");
  toolbar.style.position = "absolute";
  toolbar.style.left = "10px";
  toolbar.style.right = "10px";
  toolbar.style.bottom = "8px";
  toolbar.style.display = "flex";
  toolbar.style.alignItems = "center";
  toolbar.style.justifyContent = "space-between";
  toolbar.style.pointerEvents = "none";
  toolbar.style.fontSize = "11px";
  toolbar.style.color = "#555";

  const badge = document.createElement("span");
  badge.style.background = "rgba(255,255,255,0.9)";
  badge.style.padding = "2px 8px";
  badge.style.borderRadius = "4px";
  badge.style.border = "1px solid #e0e0e0";

  const hint = document.createElement("span");
  hint.textContent = "Drag to rotate";
  hint.style.background = "rgba(255,255,255,0.9)";
  hint.style.padding = "2px 8px";
  hint.style.borderRadius = "4px";
  hint.style.border = "1px solid #e0e0e0";

  toolbar.appendChild(badge);
  toolbar.appendChild(hint);
  wrapper.appendChild(canvas);
  wrapper.appendChild(toolbar);
  dom.appendChild(wrapper);

  const draw = () => {
    applyFigureAlignment(dom, currentNode);
    const width = Number(currentNode.attrs.width) || 360;
    const height = Number(currentNode.attrs.height) || 240;
    canvas.width = width;
    canvas.height = height;
    wrapper.style.width = `${width}px`;
    wrapper.style.height = `${height}px`;
    badge.textContent = `${String(currentNode.attrs.label || "3D Object")} · ${String(currentNode.attrs.shape || "cube")}`;

    renderThreeDScene(canvas, {
      shape: (currentNode.attrs.shape || "cube") as ThreeDShape,
      modelData: String(currentNode.attrs.modelData || ""),
      color: String(currentNode.attrs.color || "#c5108d"),
      rotationX: rx,
      rotationY: ry,
      zoom,
    });
  };

  canvas.addEventListener("pointerdown", (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    wrapper.style.cursor = "grabbing";
    canvas.setPointerCapture?.(e.pointerId);
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    ry += dx * 0.8;
    rx = Math.max(-85, Math.min(85, rx + dy * 0.8));
    draw();
  });

  const stopDragging = () => {
    if (!dragging) return;
    dragging = false;
    wrapper.style.cursor = "grab";
    const pos = getPos();
    if (typeof pos === "number" && view.editable) {
      const tr = view.state.tr.setNodeMarkup(pos, undefined, {
        ...currentNode.attrs,
        rotationX: Math.round(rx),
        rotationY: Math.round(ry),
      });
      view.dispatch(tr);
    }
  };

  canvas.addEventListener("pointerup", stopDragging);
  canvas.addEventListener("pointercancel", stopDragging);
  canvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    zoom = Math.max(0.5, Math.min(2.2, zoom - e.deltaY * 0.001));
    draw();
  });

  draw();

  return {
    dom,
    update(nextNode) {
      if (nextNode.type !== currentNode.type) return false;
      currentNode = nextNode;
      if (!dragging) {
        rx = Number(nextNode.attrs.rotationX ?? rx);
        ry = Number(nextNode.attrs.rotationY ?? ry);
      }
      draw();
      return true;
    },
    stopEvent(event) {
      return event.target === canvas;
    },
  };
}
