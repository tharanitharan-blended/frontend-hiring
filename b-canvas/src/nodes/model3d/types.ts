
import type { MediaAlignment } from "../image/types";

export type Model3DShape = "cube" | "pyramid" | "octahedron" | "custom";

export interface Model3DAttrs {
  src: string;
  name: string;
  shape: Model3DShape;
  color: string;
  width: number;
  height: number;
  align: MediaAlignment;
}
