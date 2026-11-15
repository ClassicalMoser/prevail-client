import { tableAnnouncement } from '@hints';
import type { GameOutcome } from '@gameState';
import { createMemo } from 'solid-js';
import type { Accessor } from 'solid-js';

/**
 * Builds the sentence the page's polite live region says.
 * A seat and a bot-vs-bot watch both use it, so a screen-reader player hears
 * the same kind of sentence at either table. The memo answers one string; Solid
 * writes the page's live region only when that string changes, so the player
 * hears changes and not every re-render.
 * Owns no signal: every input is an accessor the session already owns.
 */
function createTableAnnouncementMemo(inputs: {
  /** A snapshot has arrived. */
  hasGame: Accessor<boolean>;
  /** The round in play, absent before play starts. */
  roundNumber: Accessor<number | undefined>;
  /** The phase and step in words. */
  phaseLabel: Accessor<string>;
  /** Whether the game is on, ending or over. */
  outcome: Accessor<GameOutcome>;
  /** The stream sent something unreadable. */
  fault: Accessor<string | undefined>;
  /** Why the server refused the last choice. */
  rejection?: Accessor<string | undefined>;
  /** Whose move it is or what is awaited, already a sentence. */
  turn: Accessor<string | undefined>;
}): Accessor<string> {
  // One memo, so the live region sees a new string only when the table's
  // standing changes.
  const announcement = createMemo((): string => {
    const text = tableAnnouncement({
      hasGame: inputs.hasGame(),
      roundNumber: inputs.roundNumber(),
      phaseLabel: inputs.phaseLabel(),
      outcome: inputs.outcome(),
      fault: inputs.fault(),
      rejection: inputs.rejection?.(),
      turn: inputs.turn(),
    });

    // The caller gets the one sentence group for the live region.
    return text;
  });

  // The page reads this accessor in its live region.
  return announcement;
}

export { createTableAnnouncementMemo };
