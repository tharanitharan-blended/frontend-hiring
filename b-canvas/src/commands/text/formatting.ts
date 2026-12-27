import { toggleMark } from "prosemirror-commands";
import type { Command } from "prosemirror-state";

export const toggleBold: Command = (state, dispatch, view) => {
  const mark = state.schema.marks.bold;
  return mark ? toggleMark(mark)(state, dispatch, view) : false;
};

export const toggleItalic: Command = (state, dispatch, view) => {
  const mark = state.schema.marks.italic;
  return mark ? toggleMark(mark)(state, dispatch, view) : false;
};

export const toggleUnderline: Command = (state, dispatch, view) => {
  const mark = state.schema.marks.underline;
  return mark ? toggleMark(mark)(state, dispatch, view) : false;
};

export const toggleStrike: Command = (state, dispatch, view) => {
  const mark = state.schema.marks.strike;
  return mark ? toggleMark(mark)(state, dispatch, view) : false;
};

function applyMarkAttr(markName: string, attrs: Record<string, unknown>): Command {
  return (state, dispatch) => {
    const markType = state.schema.marks[markName];
    if (!markType) return false;
    const { from, to, empty } = state.selection;
    const mark = markType.create(attrs);
    if (dispatch) {
      const tr = state.tr;
      if (empty) tr.addStoredMark(mark);
      else tr.addMark(from, to, mark);
      dispatch(tr);
    }
    return true;
  };
}

export function setFontSize(size: number): Command {
  return applyMarkAttr("fontSize", { size });
}

export function setFontFamily(family: string): Command {
  return applyMarkAttr("fontFamily", { family });
}

export function setHeadingLevel(level: 0 | 1 | 2 | 3): Command {
  return (state, dispatch) => {
    const { from, to } = state.selection;
    let changed = false;
    const tr = state.tr;
    state.doc.nodesBetween(from, to, (node, pos) => {
      if (node.type.name === "paragraph" && node.attrs.level !== level) {
        tr.setNodeMarkup(pos, undefined, { ...node.attrs, level });
        changed = true;
      }
    });
    if (!changed) return false;
    if (dispatch) dispatch(tr);
    return true;
  };
}
