import type { BlockMeasureFn } from "./types";
import type { Node } from "prosemirror-model";
import { measureBlock } from "./measure-block";
export function createCachedMeasure(
  measure: BlockMeasureFn = measureBlock,
): BlockMeasureFn {
  const cache = new WeakMap<Node, number>();
  return (node: Node) => {
    const cached = cache.get(node);
    if (cached !== undefined) return cached;
    const height = measure(node);
    cache.set(node, height);
    return height;
  };
}
