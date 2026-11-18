import {
  getOtherPlayer,
  isSideAsked,
} from '@classicalmoser/prevail-rules/domain';
import type {
  Command,
  ExpectedEventInfo,
  LegalPlayerChoiceOptions,
  PhaseState,
  PlayerSide,
} from '@classicalmoser/prevail-rules/domain';
import type { GameOutcome } from '@gameState';
import { playerSideLabel } from '@gameState';
import { formatCommandLabel } from '@stateViews';

/**
 * What the rail says when no choice is owed to this seat: who the game is
 * waiting for and, in Phase 3, which commands the seat will issue after the
 * other side resolves (§4.3). Undefined when a choice is open, the game is
 * over, the seat is unknown, or nothing sensible can be said.
 * Absence is an answer, since the seat status memo asks on every change.
 * Read by `seatStatusMemo`, shown by `PlayHeader`.
 */
function waitHint(args: {
  /** The seat's legal options; a hint is only for a seat with none. */
  options: LegalPlayerChoiceOptions | undefined;
  /** The seat looking; no hint for a watcher with no seat. */
  side: PlayerSide | undefined;
  /** The round's phase as the rules hold it; undefined before a game. */
  phaseState: PhaseState | 'none' | undefined;
  /** What the rules expect next (`findExpectedEvent`); undefined once decided. */
  expected: ExpectedEventInfo | undefined;
  /** The commands each side has yet to issue (§4.3). */
  remaining: Partial<Record<PlayerSide, Command[]>> | undefined;
  /** The result, if the game is over; no one is waited for then. */
  outcome?: GameOutcome;
}): string | undefined {
  const { options, side, phaseState, expected, remaining, outcome } = args;
  // A finished game waits for no one, so the rail stays silent.
  if (outcome !== undefined && outcome.status !== 'ongoing') {
    return undefined;
  }

  // The seat has a choice to make, so the choice's own hint speaks, not this.
  if (options !== undefined) {
    return undefined;
  }

  // A watcher has no seat to wait as, and before a game there is no phase.
  if (side === undefined || phaseState === undefined) {
    return undefined;
  }
  const seatedName = playerSideLabel(side);
  const otherName = playerSideLabel(getOtherPlayer(side));
  // Whether the rules are waiting on the other side's choice.
  const otherIsAsked =
    expected?.actionType === 'playerChoice' &&
    !isSideAsked(expected.playerSource, side);

  // In Phase 3 each side issues, then resolves, in turn (§4.3). The seat that
  // is not acting should know how long it waits.
  if (phaseState !== 'none' && phaseState.phase === 'issueCommands') {
    const seatedRemaining = remaining?.[side] ?? [];
    const resolving =
      phaseState.step === 'firstPlayerResolveCommands' ||
      phaseState.step === 'secondPlayerResolveCommands';

    // The other side is resolving and this seat still has orders to give, so
    // the player is told what they will issue next.
    if (resolving && seatedRemaining.length > 0) {
      const commands = seatedRemaining.map((command) =>
        formatCommandLabel(command),
      );
      const list = commands.join(', ');
      const hint = `Waiting for ${otherName} to finish resolving — then ${seatedName} issues: ${list}`;
      // The caller gets who is resolving and what this seat will issue.
      return hint;
    }

    // Otherwise the other side is issuing or resolving, and this seat has
    // nothing to act on yet.
    if (phaseState.step !== 'complete') {
      const hint = `Waiting for ${otherName}…`;
      // The caller gets the name of the seat being waited on.
      return hint;
    }
  }

  // Phase 1: both players choose a card secretly and at once (§4.1.1). Once
  // one has chosen, the rules ask only the other.
  if (phaseState !== 'none' && phaseState.phase === 'playCards') {
    // This seat has chosen and the other has not.
    if (otherIsAsked) {
      const hint = `Waiting for ${otherName} to select a command card…`;
      return hint;
    }

    // Both have chosen and the cards are not yet revealed (§4.1.2).
    if (phaseState.step === 'chooseCards') {
      const hint = `${seatedName} has selected a card. Waiting for the round to continue…`;
      return hint;
    }
  }

  // Nothing is being waited on that the rail can name.
  return undefined;
}

export { waitHint };
