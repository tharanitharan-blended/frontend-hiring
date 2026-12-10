import { describe, expect, it } from "vitest";
import {
  assignIndexes,
  defaultIndexStrategy,
  formatIndexPath,
  type IndexEntry,
  type IndexStrategy,
} from "../src/index";

describe("B-Canvas hierarchical indexing", () => {
  it("assigns 1.0 to root and 1.1, 1.1.1, 1.2 to descendants while grouping nodeIds", () => {
    const tree: IndexEntry = {
      id: "sec-root",
      path: [],
      label: "Chapter 1",
      nodeIds: ["text1.0", "text1.1"],
      children: [
        {
          id: "sec-intro",
          path: [],
          label: "Intro",
          nodeIds: ["text1.2"],
          children: [
            {
              id: "sec-detail",
              path: [],
              label: "Details",
              nodeIds: ["text1.3"],
              children: [],
            },
          ],
        },
        {
          id: "sec-conclusion",
          path: [],
          label: "Conclusion",
          nodeIds: ["text1.4"],
          children: [],
        },
      ],
    };

    const indexed = assignIndexes(tree);

    expect(formatIndexPath(indexed.path)).toBe("1.0");
    expect(indexed.nodeIds).toEqual(["text1.0", "text1.1"]);

    expect(formatIndexPath(indexed.children[0].path)).toBe("1.1");
    expect(formatIndexPath(indexed.children[0].children[0].path)).toBe("1.1.1");
    expect(formatIndexPath(indexed.children[1].path)).toBe("1.2");
  });

  it("recalculates numbers on reorder while keeping stable section ids", () => {
    const tree: IndexEntry = {
      id: "sec-root",
      path: [1, 0],
      label: "Chapter 1",
      nodeIds: [],
      children: [
        {
          id: "sec-b",
          path: [1, 2],
          label: "Conclusion",
          nodeIds: ["text1.4"],
          children: [],
        },
        {
          id: "sec-a",
          path: [1, 1],
          label: "Intro",
          nodeIds: ["text1.2"],
          children: [],
        },
      ],
    };

    const reindexed = assignIndexes(tree);

    expect(reindexed.children[0].id).toBe("sec-b");
    expect(formatIndexPath(reindexed.children[0].path)).toBe("1.1");
    expect(reindexed.children[1].id).toBe("sec-a");
    expect(formatIndexPath(reindexed.children[1].path)).toBe("1.2");
    // Original tree was not mutated
    expect(formatIndexPath(tree.children[0].path)).toBe("1.2");
  });

  it("supports custom IndexStrategy provided by package users", () => {
    const customStrategy: IndexStrategy = {
      ...defaultIndexStrategy,
      rootPath: [2, 0],
      formatPath: (path) => path.join("-"),
    };

    const tree: IndexEntry = {
      id: "sec-root",
      path: [],
      label: "Chapter 2",
      nodeIds: ["text2.0"],
      children: [
        {
          id: "sec-sub",
          path: [],
          label: "Section A",
          nodeIds: ["text2.1"],
          children: [],
        },
      ],
    };

    const indexed = assignIndexes(tree, customStrategy);

    expect(customStrategy.formatPath(indexed.path)).toBe("2-0");
    expect(customStrategy.formatPath(indexed.children[0].path)).toBe("2-1");
  });
});
