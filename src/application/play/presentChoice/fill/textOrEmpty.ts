/**
 * Idle copy on the rail is `''`, never `undefined`.
 * Hints return `undefined` when they have nothing to say. The view still
 * carries a string so the interface does not branch on absence.
 */
// TODO(composition): a one-line pure default with no state, used only by the presenters here. Settle by moving it to `@utils` if other layers want it, or inlining it as `?? ''`.
function textOrEmpty(value: string | undefined): string {
  // The hint had nothing to say, so the rail shows an empty line.
  if (value === undefined) {
    return '';
  }

  // The hint as written.
  return value;
}

export { textOrEmpty };
