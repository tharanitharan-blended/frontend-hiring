// Shared framework-independent types for documents, editors, and package options.
import type { Node } from "prosemirror-model";
import type { Command, EditorState } from "prosemirror-state";
import type { EditorView } from "prosemirror-view";

export interface CreateEditorOptions {
  element: HTMLElement;
  initialText?: string;
  doc?: Node;
  maxHeight?: number;
  editable?: boolean;
  onStateChange?: (state: EditorState) => void;
}

export interface BCanvasEditor {
  view: EditorView;
  getState: () => EditorState;
  getDoc: () => Node;
  setDoc: (doc: Node) => void;
  exec: (command: Command) => boolean;
  setMaxHeight: (maxHeight: number) => void;
  setEditable: (editable: boolean) => void;
  destroy: () => void;
}
