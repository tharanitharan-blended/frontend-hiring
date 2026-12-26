
import type { Command } from "prosemirror-state";

function toggleMark(markName: string): Command {
  return (state, dispatch) => {
    const markType = state.schema.marks[markName];

    if (!markType) return false;

    const { from, to, empty } = state.selection;

    if (empty) {
      const marks = state.storedMarks ?? state.selection.$from.marks();
      const isActive = markType.isInSet(marks);

      if (dispatch) {
        const tr = state.tr;
        if (isActive) {
          tr.removeStoredMark(markType);
        } else {
          tr.addStoredMark(markType.create());
        }
        dispatch(tr);
      }

      return true;
    }

    const isActive = state.doc.rangeHasMark(
      from,
      to,
      markType,
    );

    if (dispatch) {
      const tr = state.tr;

      if (isActive) {
        tr.removeMark(from, to, markType);
      } else {
        tr.addMark(from, to, markType.create());
      }

      dispatch(tr);
    }

    return true;
  };
}

export const toggleBold = () => toggleMark("bold");
export const toggleItalic = () => toggleMark("italic");
export const toggleUnderline = () => toggleMark("underline");
export const toggleStrike = () => toggleMark("strike");
