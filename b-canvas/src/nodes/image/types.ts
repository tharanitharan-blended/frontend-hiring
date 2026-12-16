// TypeScript types for image-node attributes and content.
import type { TextAlignment, VerticalAlignment } from "../text/types";

export interface ImageNodeAttrs {
  src: string;
  alt?: string;
  width?: number;
  height?: number;
  align?: TextAlignment;
  verticalAlign?: VerticalAlignment;
  caption?: string;
}
