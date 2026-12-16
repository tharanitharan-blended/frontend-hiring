// Creates ProseMirror commands for font family, font size, headings, and inline formatting.
import { toggleMark } from "prosemirror-commands";
import type { Attrs, MarkType } from "prosemirror-model";
import type { Command } from "prosemirror-state";
import type { HeadingLevel } from "../../nodes/text/types";

function setInlineMark(markName: string, attrs: Attrs): Command {
  return (state, dispatch) => {
    const markType: MarkType | undefined = state.schema.marks[markName];
    if (!markType) return false;

    const { from, to, empty } = state.selection;
    const mark = markType.create(attrs);

    if (dispatch) {
      const tr = state.tr;
      if (empty) {
        tr.addStoredMark(mark);
      } else {
        tr.addMark(from, to, mark);
      }
      dispatch(tr);
    }
    return true;
  };
}

function toggleInlineMark(markName: string): Command {
  return (state, dispatch, view) => {
    const markType = state.schema.marks[markName];
    if (!markType) return false;
    return toggleMark(markType)(state, dispatch, view);
  };
}

export function setFontFamily(fontFamily: string): Command {
  return setInlineMark("fontFamily", { fontFamily });
}

export function setFontSize(fontSize: number): Command {
  const clamped = Math.max(8, Math.min(144, Math.round(fontSize)));
  return setInlineMark("fontSize", { fontSize: clamped });
}

export function toggleBold(): Command {
  return toggleInlineMark("bold");
}

export function toggleItalic(): Command {
  return toggleInlineMark("italic");
}

export function toggleUnderline(): Command {
  return toggleInlineMark("underline");
}

export function toggleStrike(): Command {
  return toggleInlineMark("strike");
}

export function setHeadingLevel(level: HeadingLevel): Command {
  return (state, dispatch) => {
    const { from, to } = state.selection;
    const tr = state.tr;
    let changed = false;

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
