/**
 * The sentence that says whose move it is, for a seat.
 * A choice in flight is "sent, waiting for the server"; an open choice is the
 * seat's turn, named by the choice's title; otherwise the wait hint says what
 * the seat waits for. `undefined` when none applies.
 * Absence is an answer: a seat with nothing owed and nothing to wait on is told
 * nothing. Read by the seat's announcement memo.
 */
function seatTurnLine(args: {
  /** A choice is on its way to the server. */
  pending: boolean;
  /** The title of the choice owed to this seat; absent when none is owed. */
  choiceTitle: string | undefined;
  /** What the seat waits for, from `waitHint`; absent when nothing is. */
  waitHint: string | undefined;
}): string | undefined {
  // The seat has sent its choice, so the player hears that it left.
  if (args.pending) {
    const sent = 'Choice sent. Waiting for the server.';

    // The caller gets the sentence that confirms the send.
    return sent;
  }

  // A choice is owed, so it is this seat's turn, and the title says to do what.
  if (args.choiceTitle !== undefined) {
    const turn = `Your turn: ${args.choiceTitle}.`;

    // The caller gets the seat's turn and its task.
    return turn;
  }

  // Not this seat's turn: whatever the seat waits for, or nothing.
  return args.waitHint;
}

export { seatTurnLine };
