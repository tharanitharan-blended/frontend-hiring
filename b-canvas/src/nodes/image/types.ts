export type MediaAlignment = "left" | "center" | "right";

export interface ImageAttrs {
  src: string;
  alt: string;
  width: number;
  height: number;
  align: MediaAlignment;
}
