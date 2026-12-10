// Defines stable identifiers, hierarchical index paths, and index strategy contracts.
export type IndexPath = number[];

export interface IndexEntry {
  id: string;
  path: IndexPath;
  label: string;
  nodeIds: string[];
  decoration?: Record<string, unknown>;
  children: IndexEntry[];
}

export interface IndexStrategy {
  rootPath: IndexPath;
  formatPath: (path: IndexPath) => string;
  getChildPath: (parentPath: IndexPath, childIndex: number) => IndexPath;
}
