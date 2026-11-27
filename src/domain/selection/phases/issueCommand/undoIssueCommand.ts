import type { IssueSelection } from './issueSelection';

/**
 * The draft after Undo: the last pick taken back. A line's first end goes
 * first; otherwise the last line, or the last unit, picked. Called by
 * `undoStagedSelection`, which offers Undo only while something is picked
 * (`hasStagedUndo`).
 */
export function undoIssueCommand(selection: IssueSelection): IssueSelection {
  // A line half picked loses its first end, and the lines before it stay.
  if (selection.lineStart !== undefined) {
    return { ...selection, lineStart: undefined };
  }

  // Otherwise the last whole line, or the last unit, comes back out; only one
  // of the two lists is ever filled, as the card's command size says.
  const undone: IssueSelection = {
    ...selection,
    lines: selection.lines.slice(0, -1),
    units: selection.units.slice(0, -1),
  };
  return undone;
}
