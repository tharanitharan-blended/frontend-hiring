
import type { Node } from "prosemirror-model";
import type { EditorView, NodeView } from "prosemirror-view";

interface Vec3 { x: number; y: number; z: number; }

const CUBE_VERTS: Vec3[] = [
  { x: -1, y: -1, z: -1 }, { x: 1, y: -1, z: -1 }, { x: 1, y: 1, z: -1 }, { x: -1, y: 1, z: -1 },
  { x: -1, y: -1, z: 1 }, { x: 1, y: -1, z: 1 }, { x: 1, y: 1, z: 1 }, { x: -1, y: 1, z: 1 },
];
const CUBE_EDGES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7],
];

const PYRAMID_VERTS: Vec3[] = [
  { x: 0, y: -1.1, z: 0 }, { x: -1, y: 0.9, z: -1 }, { x: 1, y: 0.9, z: -1 }, { x: 1, y: 0.9, z: 1 }, { x: -1, y: 0.9, z: 1 },
];
const PYRAMID_EDGES: [number, number][] = [
  [0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [2, 3], [3, 4], [4, 1],
];

const OCTA_VERTS: Vec3[] = [
  { x: 0, y: -1.2, z: 0 }, { x: 0, y: 1.2, z: 0 }, { x: -1, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 0, y: 0, z: -1 }, { x: 0, y: 0, z: 1 },
];
const OCTA_EDGES: [number, number][] = [
  [0, 2], [0, 3], [0, 4], [0, 5], [1, 2], [1, 3], [1, 4], [1, 5], [2, 4], [4, 3], [3, 5], [5, 2],
];

function getGeometry(shape: string): { verts: Vec3[]; edges: [number, number][] } {
  if (shape === "pyramid") return { verts: PYRAMID_VERTS, edges: PYRAMID_EDGES };
  if (shape === "octahedron") return { verts: OCTA_VERTS, edges: OCTA_EDGES };
  return { verts: CUBE_VERTS, edges: CUBE_EDGES };
}

export class Model3DNodeView implements NodeView {
  dom: HTMLElement;
  private canvas: HTMLCanvasElement;
  private labelEl: HTMLElement;
  private node: Node;
  private angleX = 0.45;
  private angleY = 0.65;
  private dragging = false;
  private lastX = 0;
  private lastY = 0;
  private rafId = 0;

  constructor(node: Node, _view: EditorView, _getPos: () => number | undefined) {
    this.node = node;
    this.dom = document.createElement("div");
    this.dom.className = "b-canvas-model3d";
    this.dom.contentEditable = "false";

    this.canvas = document.createElement("canvas");
    this.canvas.style.display = "block";
    this.canvas.style.width = "100%";
    this.canvas.style.height = "calc(100% - 28px)";
    this.canvas.style.cursor = "grab";

    this.labelEl = document.createElement("div");
    this.labelEl.style.fontSize = "12px";
    this.labelEl.style.color = "#4b5563";
    this.labelEl.style.textAlign = "center";
    this.labelEl.style.padding = "4px 8px";
    this.labelEl.style.userSelect = "none";

    this.dom.appendChild(this.canvas);
    this.dom.appendChild(this.labelEl);
    this.applyStyles();
    this.bindEvents();
    this.renderLoop();
  }

  private applyStyles() {
    const { width, height, align, name } = this.node.attrs;
    this.dom.dataset.type = "model3d";
    this.dom.style.width = `${width}px`;
    this.dom.style.height = `${height}px`;
    this.dom.style.maxWidth = "100%";
    this.dom.style.border = "1px solid #e5e7eb";
    this.dom.style.borderRadius = "8px";
    this.dom.style.background = "linear-gradient(180deg, #f9fafb 0%, #f3f4f6 100%)";
    this.dom.style.overflow = "hidden";
    this.dom.style.margin =
      align === "center" ? "12px auto" : align === "right" ? "12px 0 12px auto" : "12px auto 12px 0";

    this.canvas.width = Number(width) || 420;
    this.canvas.height = Math.max(120, (Number(height) || 260) - 28);
    this.labelEl.textContent = `${name || "3D Object"} (drag to rotate)`;
  }

  private bindEvents() {
    this.canvas.addEventListener("pointerdown", (e) => {
      this.dragging = true;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
      this.canvas.style.cursor = "grabbing";
    });
    window.addEventListener("pointermove", this.onPointerMove);
    window.addEventListener("pointerup", this.onPointerUp);
  }

  private onPointerMove = (e: PointerEvent) => {
    if (!this.dragging) return;
    this.angleY += (e.clientX - this.lastX) * 0.012;
    this.angleX += (e.clientY - this.lastY) * 0.012;
    this.lastX = e.clientX;
    this.lastY = e.clientY;
  };

  private onPointerUp = () => {
    if (!this.dragging) return;
    this.dragging = false;
    this.canvas.style.cursor = "grab";
  };

  private renderLoop = () => {
    if (!this.dragging) this.angleY += 0.008;
    this.draw();
    this.rafId = requestAnimationFrame(this.renderLoop);
  };

  private draw() {
    const ctx = this.canvas.getContext("2d");
    if (!ctx) return;
    const w = this.canvas.width;
    const h = this.canvas.height;
    ctx.clearRect(0, 0, w, h);

    const { shape, color } = this.node.attrs;
    const { verts, edges } = getGeometry(shape);
    const cosX = Math.cos(this.angleX), sinX = Math.sin(this.angleX);
    const cosY = Math.cos(this.angleY), sinY = Math.sin(this.angleY);
    const scale = Math.min(w, h) * 0.28;

    const projected = verts.map((v) => {
      const x1 = v.x * cosY - v.z * sinY;
      const z1 = v.x * sinY + v.z * cosY;
      const y2 = v.y * cosX - z1 * sinX;
      const z2 = v.y * sinX + z1 * cosX;
      const perspective = 3.2 / (3.2 + z2 * 0.6);
      return { x: w / 2 + x1 * scale * perspective, y: h / 2 + y2 * scale * perspective };
    });

    ctx.strokeStyle = color || "#4f46e5";
    ctx.lineWidth = 2;
    ctx.lineJoin = "round";
    ctx.beginPath();
    for (const [a, b] of edges) {
      ctx.moveTo(projected[a].x, projected[a].y);
      ctx.lineTo(projected[b].x, projected[b].y);
    }
    ctx.stroke();

    ctx.fillStyle = color || "#4f46e5";
    for (const p of projected) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  update(node: Node): boolean {
    if (node.type !== this.node.type) return false;
    this.node = node;
    this.applyStyles();
    return true;
  }

  stopEvent(event: Event): boolean {
    return event.target === this.canvas;
  }

  destroy() {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener("pointermove", this.onPointerMove);
    window.removeEventListener("pointerup", this.onPointerUp);
  }
}
