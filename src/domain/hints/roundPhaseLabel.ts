/**
 * The round and phase as one pronounceable line: "Round 3, Issue commands".
 * With no round yet it is the phase alone; with no phase it is the round alone;
 * with neither, `undefined`, so the caller says nothing rather than a dash.
 * Absence is an answer: the table has no round before the first snapshot.
 * Read by `tableAnnouncement` and by the play headers' hidden full form.
 */
function roundPhaseLabel(
  roundNumber: number | undefined,
  phaseLabel: string,
): string | undefined {
  // A phase label of "—" or nothing means no phase has begun (the label's own
  // placeholder), so only the round can be said.
  const phase = phaseLabel.trim() === '—' ? '' : phaseLabel.trim();

  // Neither is known: before the first snapshot the player is told nothing.
  if (roundNumber === undefined && phase === '') {
    // The caller gets no line.
    return undefined;
  }

  // The round alone, before the first phase begins.
  if (phase === '') {
    const roundOnly = `Round ${roundNumber}`;

    // The caller gets the round.
    return roundOnly;
  }

  // The phase alone, when the round is not known.
  if (roundNumber === undefined) {
    // The caller gets the phase.
    return phase;
  }

  // Both are known: a comma, so a screen reader pauses between them.
  const line = `Round ${roundNumber}, ${phase}`;

  // The caller gets the full pronounceable line.
  return line;
}

export { roundPhaseLabel };
