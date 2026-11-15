/**
 * One support category's button text, finished: "Formation ×4 · 1 of 2".
 * It says how many of the category's places are filled, in words a screen
 * reader can pronounce ("1 of 2", not "1/2").
 * Read by `presentSupportChoice`, shown by the support rail.
 */
function supportCategoryText(
  label: string,
  filled: number,
  places: number,
): string {
  // The label names what the category covers; the fill follows.
  const text = `${label} · ${filled} of ${places}`;

  // The caller gets the finished button text.
  return text;
}

export { supportCategoryText };
