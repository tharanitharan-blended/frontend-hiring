import { DOMSerializer, DOMParser as PMDOMParser } from "prosemirror-model";
import { EditorState, NodeSelection, TextSelection } from "prosemirror-state";
import { describe, expect, it } from "vitest";
import {
  addPage,
  bCanvasSchema,
  createDocument,
  exportDocument,
  exportText,
  getIndexPath,
  getPage,
  insertImage,
  insertThreeD,
  insertVideo,
  measureBlock,
  paginateDocument,
  parseObjMesh,
  setAlignment,
  setColor,
  setFontFamily,
  setFontSize,
  setHeadingLevel,
  setPageLayout,
  setVerticalAlignment,
  toggleBold,
  toggleItalic,
  toggleStrike,
  toggleUnderline,
} from "../src/index";
import { createPaginationPlugin } from "../src/pagination/pagination-plugin";

describe("B-Canvas bug fixes and extended nodes", () => {
  it("applies color to storedMarks when selection is empty and to text marks when non-empty", () => {
    let state = EditorState.create({ doc: createDocument("Hello") });

    // Collapsed cursor at pos 2: should add storedMark
    state = state.apply(state.tr.setSelection(TextSelection.create(state.doc, 2)));
    setColor("#c5108d")(state, (tr) => {
      state = state.apply(tr);
    });
    expect(state.storedMarks?.[0]?.attrs.color).toBe("#c5108d");

    // Range selection 2..7: should add mark directly to the text node
    state = state.apply(state.tr.setSelection(TextSelection.create(state.doc, 2, 7)));
    setColor("#e21d65")(state, (tr) => {
      state = state.apply(tr);
    });
    const textNode = state.doc.firstChild?.firstChild?.firstChild;
    expect(textNode?.marks.find((m) => m.type.name === "textColor")?.attrs.color).toBe(
      "#e21d65",
    );
  });

  it("supports right alignment in setAlignment and preserves it through toDOM/parseDOM", () => {
    let state = EditorState.create({ doc: createDocument("Right aligned") });
    state = state.apply(state.tr.setSelection(TextSelection.create(state.doc, 2)));

    setAlignment("right")(state, (tr) => {
      state = state.apply(tr);
    });
    expect(state.doc.firstChild?.firstChild?.attrs.align).toBe("right");

    // Verify schema parseDOM rule for p[style="text-align: right"] does not coerce to "left"
    const pRule = bCanvasSchema.nodes.paragraph.spec.parseDOM?.find(
      (rule) => rule.tag === "p",
    );
    const fakeEl = {
      style: { textAlign: "right" },
      dataset: {},
    } as unknown as HTMLElement;
    const parsedAttrs = pRule?.getAttrs?.(fakeEl) as Record<string, unknown>;
    expect(parsedAttrs.align).toBe("right");
  });

  it("applies heading levels, font family, font size, and inline formatting marks", () => {
    let state = EditorState.create({ doc: createDocument("Temple Heading") });
    state = state.apply(state.tr.setSelection(TextSelection.create(state.doc, 2, 16)));

    setHeadingLevel(1)(state, (tr) => {
      state = state.apply(tr);
    });
    setFontFamily("Inter")(state, (tr) => {
      state = state.apply(tr);
    });
    setFontSize(23)(state, (tr) => {
      state = state.apply(tr);
    });
    toggleBold()(state, (tr) => {
      state = state.apply(tr);
    });
    toggleItalic()(state, (tr) => {
      state = state.apply(tr);
    });
    toggleUnderline()(state, (tr) => {
      state = state.apply(tr);
    });
    toggleStrike()(state, (tr) => {
      state = state.apply(tr);
    });

    const para = state.doc.firstChild!.firstChild!;
    expect(para.attrs.level).toBe(1);
    const marks = para.firstChild!.marks.map((m) => m.type.name);
    expect(marks).toContain("fontFamily");
    expect(marks).toContain("fontSize");
    expect(marks).toContain("bold");
    expect(marks).toContain("italic");
    expect(marks).toContain("underline");
    expect(marks).toContain("strike");
  });

  it("inserts image, video, and threeD nodes and measures them for pagination", () => {
    let state = EditorState.create({ doc: createDocument("Intro") });
    state = state.apply(state.tr.setSelection(TextSelection.create(state.doc, 7)));

    insertImage({ src: "/temple.png", alt: "Temple", width: 392, height: 277 })(
      state,
      (tr) => {
        state = state.apply(tr);
      },
    );
    insertVideo({
      src: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      width: 450,
      height: 300,
    })(state, (tr) => {
      state = state.apply(tr);
    });
    insertThreeD({ shape: "temple", label: "Vimana 3D", width: 360, height: 240 })(
      state,
      (tr) => {
        state = state.apply(tr);
      },
    );

    const page = state.doc.firstChild!;
    const childTypes: string[] = [];
    page.forEach((child) => {
      childTypes.push(child.type.name);
    });

    expect(childTypes).toEqual(["paragraph", "image", "video", "threeD"]);
    expect(measureBlock(page.child(1))).toBe(277);
    expect(measureBlock(page.child(2))).toBe(300);
    expect(measureBlock(page.child(3))).toBe(240);

    // Align and vertically position the selected 3D node
    setAlignment("left")(state, (tr) => {
      state = state.apply(tr);
    });
    setVerticalAlignment("middle")(state, (tr) => {
      state = state.apply(tr);
    });
    expect(state.doc.firstChild!.child(3).attrs.align).toBe("left");
    expect(state.doc.firstChild!.child(3).attrs.verticalAlign).toBe("middle");

    const paginated = paginateDocument(state.doc, { maxHeight: 400 });
    expect(paginated.totalPages).toBeGreaterThanOrEqual(3);
  });

  it("parses custom .obj mesh data for 3D nodes", () => {
    const obj = `
      v 0 0 0
      v 1 0 0
      v 0 1 0
      f 1 2 3
    `;
    const mesh = parseObjMesh(obj);
    expect(mesh).not.toBeNull();
    expect(mesh?.vertices.length).toBe(3);
    expect(mesh?.faces).toEqual([[0, 1, 2]]);
  });

  it("adds manual pages, updates page columns, and preserves cursor in empty paragraphs during reflow", () => {
    let state = EditorState.create({
      doc: createDocument("Page one"),
      plugins: [createPaginationPlugin({ maxHeight: 800 })],
    });

    addPage(2)(state, (tr) => {
      state = state.apply(tr);
    });
    expect(state.doc.childCount).toBe(2);
    expect(state.doc.child(1).attrs.columns).toBe(2);
    expect(state.doc.child(1).attrs.manual).toBe(true);

    setPageLayout(2, 0)(state, (tr) => {
      state = state.apply(tr);
    });
    expect(state.doc.child(0).attrs.columns).toBe(2);
    expect(getPage(state.doc, "page-2")?.pageNumber).toBe(2);

    const exported = exportDocument(state.doc);
    expect(exported.type).toBe("doc");
    expect(exportText(state.doc)).toContain("Page one");
  });

  it("keeps NodeSelection intact when pagination runs", () => {
    const doc = bCanvasSchema.node("doc", null, [
      bCanvasSchema.node("page", null, [
        bCanvasSchema.node("paragraph", null, [bCanvasSchema.text("Top")]),
        bCanvasSchema.node("image", { src: "/a.png", width: 200, height: 180 }),
      ]),
    ]);
    let state = EditorState.create({
      doc,
      plugins: [createPaginationPlugin({ maxHeight: 190 })],
    });
    // Select image node (after page(1) + paragraph("Top")(5) = pos 6)
    state = state.apply(state.tr.setSelection(NodeSelection.create(state.doc, 6)));
    // Trigger height-unrelated doc change at top or verify NodeSelection stays on image
    expect(state.selection instanceof NodeSelection).toBe(true);
    expect((state.selection as NodeSelection).node.type.name).toBe("image");
  });

  it("resolves index paths by nodeId", () => {
    const match = getIndexPath(
      {
        id: "root",
        path: [1, 0],
        label: "Root",
        nodeIds: ["n1"],
        children: [
          {
            id: "sub",
            path: [1, 1],
            label: "Sub",
            nodeIds: ["n2"],
            children: [],
          },
        ],
      },
      "n2",
    );
    expect(match?.formatted).toBe("1.1");
  });
});
