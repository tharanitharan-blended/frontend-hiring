
import type { MediaAlignment } from "../image/types";

export interface VideoAttrs {
  src: string;
  width: number;
  height: number;
  align: MediaAlignment;
  controls: boolean;
}
