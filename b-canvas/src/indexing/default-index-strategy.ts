// Provides the default hierarchical numbering rules, including the page root path.
import { formatIndexPath } from "./format-index-path";
import type { IndexPath, IndexStrategy } from "./types";
export const defaultIndexStrategy: IndexStrategy = {
  rootPath: [1, 0],
  formatPath: formatIndexPath,
  getChildPath(parentPath: IndexPath, childIndex: number): IndexPath {
    const nextNumber = childIndex + 1;
    if (parentPath.length === 2 && parentPath[1] === 0) {
      return [parentPath[0], nextNumber];
    }
    return [...parentPath, nextNumber];
  },
};
