/**
 * Idle copy on the rail is `''`, never `undefined`.
 * Hints return `undefined` when they have nothing to say. The view still
 * carries a string so the interface does not branch on absence.
 */
function textOrEmpty(value: string | undefined): string {
  if (value === undefined) {
    return '';
  }
  return value;
}

export { textOrEmpty };
