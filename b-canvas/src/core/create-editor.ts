import { baseKeymap } from "prosemirror-commands";
import { history, redo, undo } from "prosemirror-history";
import { keymap } from "prosemirror-keymap";
import { EditorState } from "prosemirror-state";
import { EditorView } from "prosemirror-view";
import { Model3DNodeView } from "../nodes/model3d/node-view";
import {
  createPaginationPlugin,
  type PaginationPluginConfig,
} from "../pagination/pagination-plugin";
import { A4_PAGE_HEIGHT } from "../pagination/types";
import { bCanvasSchema, createDocument } from "./create-document";
import type { BCanvasEditor, CreateEditorOptions } from "./types";

export function createEditor(options: CreateEditorOptions): BCanvasEditor {
  const {
    element,
    initialText,
    doc,
    maxHeight = A4_PAGE_HEIGHT,
    onStateChange,
  } = options;
  const paginationConfig: PaginationPluginConfig = { maxHeight };

  const state = EditorState.create({
    doc: doc ?? createDocument(initialText),
    schema: bCanvasSchema,
    plugins: [
      history(),
      keymap({
        "Mod-z": undo,
        "Mod-y": redo,
        "Shift-Mod-z": redo,
      }),
      keymap(baseKeymap), // this a plugin option the keymap plugin adds basic keyboard mappings like enter like that
      createPaginationPlugin(paginationConfig),
    ],
  });

  const view = new EditorView(element, {
    state,
    nodeViews: {
      model3d: (node, editorView, getPos) =>
        new Model3DNodeView(node, editorView, getPos),
    },
    dispatchTransaction(tr) {
      const nextState = view.state.apply(tr);
      view.updateState(nextState);
      onStateChange?.(nextState);
    },
  });

  return {
    view,
    getState: () => view.state,
    getDoc: () => view.state.doc,
    setDoc: (nextDoc) => {
      const tr = view.state.tr.replaceWith(
        0,
        view.state.doc.content.size,
        nextDoc.content,
      );
      tr.setMeta("addToHistory", false);
      view.dispatch(tr);
      view.focus();
    },
    exec: (command) => {
      const handled = command(view.state, view.dispatch);
      view.focus();
      return handled;
    },
    setMaxHeight: (nextHeight) => {
      paginationConfig.maxHeight = nextHeight;
      view.dispatch(view.state.tr);
    },
    destroy: () => {
      view.destroy();
    },
  };
}
