/**
 * A sentence ends in a stop, so sentences joined together read as speech.
 * The server's and the rules' words may or may not carry one already; this adds
 * a full stop only when none is there.
 * Read by `rejectionNotice` and `tableAnnouncement`.
 */
function endSentence(text: string): string {
  // Surrounding space is not part of the sentence.
  const trimmed = text.trim();

  // A stop, question mark, exclamation or ellipsis already ends it.
  const stopped = /[.!?…]$/u.test(trimmed) ? trimmed : `${trimmed}.`;

  // The caller gets a sentence that ends in a stop.
  return stopped;
}

export { endSentence };
