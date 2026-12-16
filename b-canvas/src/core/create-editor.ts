// Creates a ProseMirror editor configured with the package's default schema and plugins.
import { baseKeymap } from "prosemirror-commands";
import { history, redo, undo } from "prosemirror-history";
import { keymap } from "prosemirror-keymap";
import { EditorState } from "prosemirror-state";
import { EditorView } from "prosemirror-view";
import {
  createThreeDNodeView,
  createVideoNodeView,
} from "../nodes/media-node-views";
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
    editable = true,
    onStateChange,
  } = options;
  const paginationConfig: PaginationPluginConfig = { maxHeight };
  let isEditable = editable;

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
      keymap(baseKeymap),
      createPaginationPlugin(paginationConfig),
    ],
  });

  const view = new EditorView(element, {
    state,
    editable: () => isEditable,
    nodeViews: {
      video: (node) => createVideoNodeView(node),
      threeD: (node, editorView, getPos) =>
        createThreeDNodeView(node, editorView, getPos),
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
      if (isEditable) view.focus();
    },
    exec: (command) => {
      const handled = command(view.state, view.dispatch, view);
      if (isEditable) view.focus();
      return handled;
    },
    setMaxHeight: (nextHeight) => {
      paginationConfig.maxHeight = nextHeight;
      view.dispatch(view.state.tr);
    },
    setEditable: (nextEditable) => {
      isEditable = nextEditable;
      view.setProps({ editable: () => isEditable });
    },
    destroy: () => {
      view.destroy();
    },
  };
}
