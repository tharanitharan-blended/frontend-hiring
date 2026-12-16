// TypeScript types for 3D scene references and node attributes.
import type { TextAlignment, VerticalAlignment } from "../text/types";

export type ThreeDShape = "cube" | "pyramid" | "octahedron" | "temple" | "custom";

export interface ThreeDNodeAttrs {
  shape?: ThreeDShape;
  src?: string;
  modelData?: string;
  label?: string;
  color?: string;
  width?: number;
  height?: number;
  align?: TextAlignment;
  verticalAlign?: VerticalAlignment;
  rotationX?: number;
  rotationY?: number;
}
