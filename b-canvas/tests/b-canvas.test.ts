import { EditorState, TextSelection } from "prosemirror-state";
import { describe, expect, it } from "vitest";
import {
  bCanvasSchema,
  createDocument,
  paginateDocument,
  setAlignment,
  setColor,
} from "../src/index";
import { insertImage } from "../src/index";
import { insertVideo } from "../src/index";
import { insertModel3D } from "../src/index";

describe("B-Canvas core", () => {
  it("creates a document with initial text", () => {
    const doc = createDocument("Hello B-Canvas");
    expect(doc.childCount).toBe(1);
    expect(doc.textContent).toBe("Hello B-Canvas");
  });

  it("applies alignment and color commands via transactions", () => {
    let state = EditorState.create({ doc: createDocument("Hello") });

    // Select all text inside the first paragraph (doc -> page -> paragraph: positions 2..7)
    state = state.apply(
      state.tr.setSelection(TextSelection.create(state.doc, 2, 7)),
    );

    setAlignment("center")(state, (tr) => {
      state = state.apply(tr);
    });
    expect(state.doc.firstChild?.firstChild?.attrs.align).toBe("center");

    setColor("#ff0000")(state, (tr) => {
      state = state.apply(tr);
    });
    const textNode = state.doc.firstChild?.firstChild?.firstChild;
    expect(textNode?.marks[0]?.attrs.color).toBe("#ff0000");
  });

  it("splits overflowing paragraphs across pages and flags un-splittable overflow", () => {
    const doc = bCanvasSchema.node("doc", null, [
      bCanvasSchema.node("page", null, [
        bCanvasSchema.node("paragraph", null, [bCanvasSchema.text("Short 1")]),
        bCanvasSchema.node("paragraph", null, [bCanvasSchema.text("Short 2")]),
        bCanvasSchema.node("paragraph", null, [
          bCanvasSchema.text("A".repeat(200)),
        ]),
      ]),
    ]);

    const splitResult = paginateDocument(doc, { maxHeight: 48 });
    expect(splitResult.totalPages).toBe(3);
    expect(splitResult.pages[1].usedHeight).toBe(48);
    expect(splitResult.pages[2].usedHeight).toBe(24);
    expect(splitResult.pages[2].overflowed).toBe(false);

    // Non-splittable block taller than maxHeight still flags overflow
    const overflowResult = paginateDocument(doc, { maxHeight: 48 }, () => 100);
    expect(overflowResult.pages[0].overflowed).toBe(true);
  });

  it("re-merges split continuation paragraphs when page height increases, keeping user paragraphs separate", () => {
    const longDoc = bCanvasSchema.node("doc", null, [
      bCanvasSchema.node("page", null, [
        bCanvasSchema.node("paragraph", null, [
          bCanvasSchema.text("A".repeat(200)),
        ]),
        bCanvasSchema.node("paragraph", null, [bCanvasSchema.text("User para 2")]),
      ]),
    ]);

    const split = paginateDocument(longDoc, { maxHeight: 48 });
    expect(split.totalPages).toBe(2);

    // Build a doc from the split pages, then re-paginate with larger maxHeight
    const splitDoc = bCanvasSchema.node(
      "doc",
      null,
      split.pages.map((p) => bCanvasSchema.node("page", null, p.blocks)),
    );
    const merged = paginateDocument(splitDoc, { maxHeight: 200 });
    expect(merged.totalPages).toBe(1);
    expect(merged.pages[0].blocks.length).toBe(2);
    expect(merged.pages[0].blocks[0].textContent).toBe("A".repeat(200));
    expect(merged.pages[0].blocks[1].textContent).toBe("User para 2");
  });
  it("creates an image node", () => {
    const image = bCanvasSchema.nodes.image.create({
      src: "https://example.com/image.png",
      alt: "Test image",
      width: 300,
      height: 200,
    });

    expect(image.type.name).toBe("image");
    expect(image.attrs.src).toBe("https://example.com/image.png");
    expect(image.attrs.alt).toBe("Test image");
  });

  it("serializes an image node to HTML specification", () => {
    const image = bCanvasSchema.nodes.image.create({
      src: "https://example.com/image.png",
      alt: "Test image",
      width: 300,
      height: 200,
    });

    const output = image.type.spec.toDOM!(image);

    expect(output).toEqual([
      "img",
      {
        src: "https://example.com/image.png",
        alt: "Test image",
        width: 300,
        height: 200,
      },
    ]);
  });

  it("inserts an image into the document", () => {
    const doc = createDocument("Hello world");

    const state = EditorState.create({
      doc,
    });

    let updatedState = state;

    const command = insertImage({
      src: "https://example.com/image.png",
      alt: "Test image",
      width: 300,
      height: 200,
    });

    const result = command(state, (tr) => {
      updatedState = state.apply(tr);
    });

    expect(result).toBe(true);

    let imageFound = false;

    updatedState.doc.descendants((node) => {
      if (node.type.name === "image") {
        imageFound = true;
        expect(node.attrs.src).toBe("https://example.com/image.png");
        expect(node.attrs.alt).toBe("Test image");
      }
    });

    expect(imageFound).toBe(true);
  });

  it("inserts a video into the document", () => {
    const doc = createDocument("Hello world");
    const state = EditorState.create({ doc });

    let updatedState = state;

    const command = insertVideo({
      src: "https://example.com/video.mp4",
      width: 500,
      height: 300,
    });

    const result = command(state, (tr) => {
      updatedState = state.apply(tr);
    });

    expect(result).toBe(true);

    let videoFound = false;

    updatedState.doc.descendants((node) => {
      if (node.type.name === "video") {
        videoFound = true;
        expect(node.attrs.src).toBe("https://example.com/video.mp4");
        expect(node.attrs.width).toBe(500);
        expect(node.attrs.height).toBe(300);
      }
    });

    expect(videoFound).toBe(true);
  });


  it("inserts a 3D model into the document", () => {
    const doc = createDocument("Hello world");
    const state = EditorState.create({ doc });

    let updatedState = state;

    const command = insertModel3D({
      src: "https://example.com/model.glb",
      alt: "Demo 3D model",
      width: 500,
      height: 350,
    });

    const result = command(state, (tr) => {
      updatedState = state.apply(tr);
    });

    expect(result).toBe(true);

    let modelFound = false;

    updatedState.doc.descendants((node) => {
      if (node.type.name === "model3d") {
        modelFound = true;
        expect(node.attrs.src).toBe("https://example.com/model.glb");
        expect(node.attrs.alt).toBe("Demo 3D model");
        expect(node.attrs.width).toBe(500);
        expect(node.attrs.height).toBe(350);
      }
    });

    expect(modelFound).toBe(true);
  });



});
