// Resolves the hierarchical index path for a content node in a document.
import { formatIndexPath } from "./format-index-path";
import type { IndexEntry, IndexPath } from "./types";

export function getIndexPath(
  root: IndexEntry,
  nodeId: string,
): { path: IndexPath; formatted: string } | null {
  function find(entry: IndexEntry): IndexPath | null {
    if (entry.nodeIds.includes(nodeId) || entry.id === nodeId) {
      return entry.path;
    }
    for (const child of entry.children) {
      const match = find(child);
      if (match) return match;
    }
    return null;
  }

  const path = find(root);
  if (!path) return null;
  return { path, formatted: formatIndexPath(path) };
}
