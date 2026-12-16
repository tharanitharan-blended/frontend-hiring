// TypeScript types for video-node attributes and content.
import type { TextAlignment, VerticalAlignment } from "../text/types";

export interface VideoNodeAttrs {
  src: string;
  poster?: string;
  title?: string;
  width?: number;
  height?: number;
  align?: TextAlignment;
  verticalAlign?: VerticalAlignment;
  controls?: boolean;
}
