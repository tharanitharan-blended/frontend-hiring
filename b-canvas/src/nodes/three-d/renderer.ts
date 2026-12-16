// Pure-TypeScript 3D software renderer on HTML5 Canvas (no external 3D dependencies).
import type { ThreeDShape } from "./types";

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface Mesh3D {
  vertices: Vec3[];
  faces: number[][];
}

function buildCubeMesh(): Mesh3D {
  return {
    vertices: [
      { x: -1, y: -1, z: -1 },
      { x: 1, y: -1, z: -1 },
      { x: 1, y: 1, z: -1 },
      { x: -1, y: 1, z: -1 },
      { x: -1, y: -1, z: 1 },
      { x: 1, y: -1, z: 1 },
      { x: 1, y: 1, z: 1 },
      { x: -1, y: 1, z: 1 },
    ],
    faces: [
      [0, 1, 2, 3],
      [4, 7, 6, 5],
      [0, 4, 5, 1],
      [1, 5, 6, 2],
      [2, 6, 7, 3],
      [3, 7, 4, 0],
    ],
  };
}

function buildPyramidMesh(): Mesh3D {
  return {
    vertices: [
      { x: -1.1, y: -0.9, z: -1.1 },
      { x: 1.1, y: -0.9, z: -1.1 },
      { x: 1.1, y: -0.9, z: 1.1 },
      { x: -1.1, y: -0.9, z: 1.1 },
      { x: 0, y: 1.25, z: 0 },
    ],
    faces: [
      [0, 3, 2, 1],
      [0, 1, 4],
      [1, 2, 4],
      [2, 3, 4],
      [3, 0, 4],
    ],
  };
}

function buildOctahedronMesh(): Mesh3D {
  return {
    vertices: [
      { x: 0, y: 1.3, z: 0 },
      { x: 1.1, y: 0, z: 0 },
      { x: 0, y: 0, z: 1.1 },
      { x: -1.1, y: 0, z: 0 },
      { x: 0, y: 0, z: -1.1 },
      { x: 0, y: -1.3, z: 0 },
    ],
    faces: [
      [0, 1, 2],
      [0, 2, 3],
      [0, 3, 4],
      [0, 4, 1],
      [5, 2, 1],
      [5, 3, 2],
      [5, 4, 3],
      [5, 1, 4],
    ],
  };
}

function addBoxToMesh(
  mesh: Mesh3D,
  cx: number,
  cy: number,
  cz: number,
  sx: number,
  sy: number,
  sz: number,
) {
  const base = mesh.vertices.length;
  const hx = sx / 2;
  const hy = sy / 2;
  const hz = sz / 2;
  mesh.vertices.push(
    { x: cx - hx, y: cy - hy, z: cz - hz },
    { x: cx + hx, y: cy - hy, z: cz - hz },
    { x: cx + hx, y: cy + hy, z: cz - hz },
    { x: cx - hx, y: cy + hy, z: cz - hz },
    { x: cx - hx, y: cy - hy, z: cz + hz },
    { x: cx + hx, y: cy - hy, z: cz + hz },
    { x: cx + hx, y: cy + hy, z: cz + hz },
    { x: cx - hx, y: cy + hy, z: cz + hz },
  );
  mesh.faces.push(
    [base + 0, base + 1, base + 2, base + 3],
    [base + 4, base + 7, base + 6, base + 5],
    [base + 0, base + 4, base + 5, base + 1],
    [base + 1, base + 5, base + 6, base + 2],
    [base + 2, base + 6, base + 7, base + 3],
    [base + 3, base + 7, base + 4, base + 0],
  );
}

function buildTempleMesh(): Mesh3D {
  const mesh: Mesh3D = { vertices: [], faces: [] };
  // Stepped Dravidian vimana tiers
  addBoxToMesh(mesh, 0, -0.75, 0, 2.0, 0.45, 2.0);
  addBoxToMesh(mesh, 0, -0.3, 0, 1.5, 0.45, 1.5);
  addBoxToMesh(mesh, 0, 0.15, 0, 1.05, 0.45, 1.05);
  addBoxToMesh(mesh, 0, 0.58, 0, 0.65, 0.42, 0.65);
  addBoxToMesh(mesh, 0, 0.96, 0, 0.28, 0.34, 0.28);
  return mesh;
}

export function parseObjMesh(objText: string): Mesh3D | null {
  const vertices: Vec3[] = [];
  const faces: number[][] = [];

  for (const rawLine of objText.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const parts = line.split(/\s+/);
    if (parts[0] === "v" && parts.length >= 4) {
      const x = Number(parts[1]);
      const y = Number(parts[2]);
      const z = Number(parts[3]);
      if (Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z)) {
        vertices.push({ x, y, z });
      }
    } else if (parts[0] === "f" && parts.length >= 4) {
      const indices: number[] = [];
      for (let i = 1; i < parts.length; i++) {
        const idx = parseInt(parts[i].split("/")[0], 10);
        if (Number.isFinite(idx)) {
          indices.push(idx > 0 ? idx - 1 : vertices.length + idx);
        }
      }
      if (indices.length >= 3) {
        faces.push(indices);
      }
    }
  }

  if (vertices.length === 0 || faces.length === 0) return null;

  // Normalize mesh to fit nicely inside [-1.2, 1.2]
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;
  for (const v of vertices) {
    minX = Math.min(minX, v.x); maxX = Math.max(maxX, v.x);
    minY = Math.min(minY, v.y); maxY = Math.max(maxY, v.y);
    minZ = Math.min(minZ, v.z); maxZ = Math.max(maxZ, v.z);
  }
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const cz = (minZ + maxZ) / 2;
  const scale = Math.max(maxX - minX, maxY - minY, maxZ - minZ) || 1;

  return {
    vertices: vertices.map((v) => ({
      x: ((v.x - cx) / scale) * 2.2,
      y: ((v.y - cy) / scale) * 2.2,
      z: ((v.z - cz) / scale) * 2.2,
    })),
    faces,
  };
}

function getMeshForShape(shape: ThreeDShape, modelData?: string): Mesh3D {
  if (shape === "custom" && modelData) {
    const parsed = parseObjMesh(modelData);
    if (parsed) return parsed;
  }
  switch (shape) {
    case "pyramid":
      return buildPyramidMesh();
    case "octahedron":
      return buildOctahedronMesh();
    case "temple":
      return buildTempleMesh();
    case "cube":
    default:
      return buildCubeMesh();
  }
}

function parseHexRgb(hex: string): [number, number, number] {
  const cleaned = hex.replace("#", "").trim();
  if (cleaned.length === 3) {
    return [
      parseInt(cleaned[0] + cleaned[0], 16) || 197,
      parseInt(cleaned[1] + cleaned[1], 16) || 16,
      parseInt(cleaned[2] + cleaned[2], 16) || 141,
    ];
  }
  if (cleaned.length >= 6) {
    return [
      parseInt(cleaned.slice(0, 2), 16) || 197,
      parseInt(cleaned.slice(2, 4), 16) || 16,
      parseInt(cleaned.slice(4, 6), 16) || 141,
    ];
  }
  return [197, 16, 141];
}

function rotatePoint(p: Vec3, rxDeg: number, ryDeg: number): Vec3 {
  const rx = (rxDeg * Math.PI) / 180;
  const ry = (ryDeg * Math.PI) / 180;

  // Rotate around Y axis
  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const x1 = p.x * cosY - p.z * sinY;
  const z1 = p.x * sinY + p.z * cosY;

  // Rotate around X axis
  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  const y2 = p.y * cosX - z1 * sinX;
  const z2 = p.y * sinX + z1 * cosX;

  return { x: x1, y: y2, z: z2 };
}

export function renderThreeDScene(
  canvas: HTMLCanvasElement,
  options: {
    shape: ThreeDShape;
    modelData?: string;
    color: string;
    rotationX: number;
    rotationY: number;
    zoom?: number;
  },
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const width = canvas.width;
  const height = canvas.height;
  ctx.clearRect(0, 0, width, height);

  // Subtle studio backdrop grid
  ctx.fillStyle = "#f7f9fc";
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = "#e6eaf2";
  ctx.lineWidth = 1;
  for (let gx = 24; gx < width; gx += 24) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, height);
    ctx.stroke();
  }
  for (let gy = 24; gy < height; gy += 24) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(width, gy);
    ctx.stroke();
  }

  const mesh = getMeshForShape(options.shape, options.modelData);
  const transformed = mesh.vertices.map((v) =>
    rotatePoint(v, options.rotationX, options.rotationY),
  );

  const zoom = options.zoom ?? 1;
  const fov = Math.min(width, height) * 0.42 * zoom;
  const cameraDist = 4.2;

  const projected = transformed.map((v) => {
    const depth = cameraDist - v.z;
    const scale = fov / Math.max(0.5, depth);
    return {
      x: width / 2 + v.x * scale,
      y: height / 2 - v.y * scale,
    };
  });

  const [baseR, baseG, baseB] = parseHexRgb(options.color || "#c5108d");
  const lightDir = { x: 0.45, y: 0.7, z: 0.55 };
  const lightLen = Math.hypot(lightDir.x, lightDir.y, lightDir.z);
  lightDir.x /= lightLen;
  lightDir.y /= lightLen;
  lightDir.z /= lightLen;

  const drawableFaces = mesh.faces
    .map((face) => {
      const p0 = transformed[face[0]];
      const p1 = transformed[face[1]];
      const p2 = transformed[face[2]];
      if (!p0 || !p1 || !p2) return null;

      // Face normal via cross product
      const ux = p1.x - p0.x, uy = p1.y - p0.y, uz = p1.z - p0.z;
      const vx = p2.x - p0.x, vy = p2.y - p0.y, vz = p2.z - p0.z;
      const nx = uy * vz - uz * vy;
      const ny = uz * vx - ux * vz;
      const nz = ux * vy - uy * vx;
      const nLen = Math.hypot(nx, ny, nz) || 1;

      const avgZ =
        face.reduce((sum, idx) => sum + (transformed[idx]?.z ?? 0), 0) / face.length;
      const intensity = Math.max(
        0.35,
        Math.min(1.05, 0.52 + ((nx / nLen) * lightDir.x + (ny / nLen) * lightDir.y + (nz / nLen) * lightDir.z) * 0.48),
      );

      return { face, avgZ, intensity };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .sort((a, b) => a.avgZ - b.avgZ);

  for (const item of drawableFaces) {
    ctx.beginPath();
    item.face.forEach((vertIdx, i) => {
      const pt = projected[vertIdx];
      if (!pt) return;
      if (i === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.closePath();

    const r = Math.min(255, Math.round(baseR * item.intensity));
    const g = Math.min(255, Math.round(baseG * item.intensity));
    const b = Math.min(255, Math.round(baseB * item.intensity));
    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.88)`;
    ctx.fill();

    ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
    ctx.lineWidth = 1.25;
    ctx.stroke();
  }
}
