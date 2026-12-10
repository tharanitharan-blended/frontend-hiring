// Assigns hierarchical index paths to document content using an index strategy.
import { defaultIndexStrategy } from "./default-index-strategy";
import type { IndexEntry,IndexPath,IndexStrategy } from "./types";
export function assignIndexes(
    root:IndexEntry,
    strategy:IndexStrategy=defaultIndexStrategy
): IndexEntry{
    function walk(entry: IndexEntry,path:IndexPath):IndexEntry{
        return {
            ...entry,
            path,
            children:entry.children.map((child,index)=>walk(child,strategy.getChildPath(path,index))),
        };
    }
    return walk(root,strategy.rootPath);
}
//here walk is a recursive function which iterates to  every node while on reorder and assigning index.O(N)