import { gameOutcomeDetail } from '@gameState';
import type { GameOutcome } from '@gameState';
import { roundPhaseLabel } from './roundPhaseLabel';

/** A sentence ends in a stop, so joined sentences read as speech. */
function endSentence(text: string): string {
  // The server's and the rules' words may or may not carry a stop already.
  const trimmed = text.trim();
  const stopped = /[.!?…]$/u.test(trimmed) ? trimmed : `${trimmed}.`;

  // The caller gets a sentence that ends in a stop.
  return stopped;
}

/**
 * The one sentence a table's polite live region says.
 * It is the table as it stands, not an event log: Solid writes the region only
 * when this text changes, so the player hears a change of phase, of turn, a
 * refusal, a fault or the ending, and not every re-render.
 * A fault, a refusal and the ending come first, each alone, because each
 * outranks the state beneath it. Otherwise the round and phase come first, then
 * whose move it is. Before the first snapshot there is nothing to say: `''`.
 * Read by `createTableAnnouncementMemo`.
 */
// TODO(wrong): the opponent's last move is not announced. The fold's events carry it but no module words a move in plain terms yet; a `describeOpponentMove` over the folded event would settle it.
function tableAnnouncement(args: {
  /** A snapshot has arrived, so a round and phase exist to say. */
  hasGame: boolean;
  /** The round in play, absent before play starts. */
  roundNumber: number | undefined;
  /** The phase and step in words. */
  phaseLabel: string;
  /** Whether the game is on, ending or over. */
  outcome: GameOutcome;
  /** The stream sent something this client cannot read. */
  fault: string | undefined;
  /** Why the server refused the seat's last choice. */
  rejection: string | undefined;
  /** Whose move it is or what is awaited, already a sentence. */
  turn: string | undefined;
}): string {
  // A fault outranks everything: the table may not be what it seems.
  if (args.fault !== undefined) {
    const faulted = `Connection problem. ${endSentence(args.fault)}`;

    // The caller gets the fault alone.
    return faulted;
  }

  // The server refused the choice, so the player hears why before anything
  // else; it is the result of what they just did.
  if (args.rejection !== undefined) {
    const refused = `Choice rejected. ${endSentence(args.rejection)}`;

    // The caller gets the refusal and its reason.
    return refused;
  }

  // Nothing is on the table yet, so there is nothing to announce.
  if (!args.hasGame) {
    // The caller gets silence.
    return '';
  }

  // The game has ended, or is being ended: the result is all that matters.
  const detail = gameOutcomeDetail(args.outcome);
  if (detail !== undefined) {
    const ended = `Game over. ${detail}`;

    // The caller gets the winner.
    return ended;
  }

  // Otherwise: where the game is, then whose move.
  const place = roundPhaseLabel(args.roundNumber, args.phaseLabel);
  const sentences = [place, args.turn]
    .filter((part): part is string => part !== undefined)
    .map((part) => endSentence(part));
  const state = sentences.join(' ');

  // The caller gets the phase and the turn as one sentence group.
  return state;
}

export { tableAnnouncement };
