// Formats an index path as a display string such as "1.1.1".
import type { IndexPath } from "./types";
export function formatIndexPath(path: IndexPath): string {
  return path.join(".");
}
