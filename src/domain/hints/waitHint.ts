import { getOtherPlayer } from '@classicalmoser/prevail-rules/domain';
import type {
  Command,
  LegalPlayerChoiceOptions,
  PlayerSide,
} from '@classicalmoser/prevail-rules/domain';
import type { GameOutcome, PhaseSummary } from '@gameState';
import { playerSideLabel } from '@gameState';
import type { PlayCardSlotsView } from '@stateViews';
import { formatCommandLabel } from '@stateViews';

/**
 * What the rail says when no choice is owed to this seat: who the game is
 * waiting for and, in Phase 3, which commands the seat will issue after the
 * other side resolves (§4.3). Undefined when a choice is open, the game is
 * over, the seat is unknown, or nothing sensible can be said.
 * Absence is an answer, since the seat status memo asks on every change.
 * Read by `seatStatusMemo`, shown by `PlayHeader`.
 */
// TODO(composition): the phase is read from the display text of `phaseSummary.step` (`includes('Resolve')`, `includes('Issue')`) and a card slot's `label === 'Selected'`; both are words written for the player in other modules, so rewording them there silently changes the hint here. Settle by reading the rules phase and step, and the slot's kind, instead.
function waitHint(args: {
  /** The seat's legal options; a hint is only for a seat with none. */
  options: LegalPlayerChoiceOptions | undefined;
  /** The seat looking; no hint for a watcher with no seat. */
  side: PlayerSide | undefined;
  /** The phase and step in words, for Phase 3's issue and resolve steps. */
  phaseSummary: PhaseSummary | undefined;
  /** The commands each side has yet to issue (§4.3). */
  remaining: Partial<Record<PlayerSide, Command[]>> | undefined;
  /** Where each side's chosen card stands, for Phase 1. */
  playCardSlots: PlayCardSlotsView;
  /** The result, if the game is over; no one is waited for then. */
  outcome?: GameOutcome;
}): string | undefined {
  const { options, side, phaseSummary, remaining, playCardSlots, outcome } =
    args;
  // A finished game waits for no one, so the rail stays silent.
  if (outcome !== undefined && outcome.status !== 'ongoing') {
    return undefined;
  }

  // The seat has a choice to make, so the choice's own hint speaks, not this.
  if (options !== undefined) {
    return undefined;
  }

  // A watcher has no seat to wait as.
  if (side === undefined) {
    return undefined;
  }
  const seatedName = playerSideLabel(side);
  const otherName = playerSideLabel(getOtherPlayer(side));

  // In Phase 3 each side issues, then resolves, in turn (§4.3). The seat that
  // is not acting should know how long it waits.
  if (
    phaseSummary !== undefined &&
    phaseSummary.kind === 'phase' &&
    phaseSummary.phase === 'issueCommands'
  ) {
    const seatedRemaining = remaining?.[side] ?? [];

    // The other side is resolving and this seat still has orders to give, so
    // the player is told what they will issue next.
    if (phaseSummary.step.includes('Resolve') && seatedRemaining.length > 0) {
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
    if (
      phaseSummary.step.includes('Issue') ||
      phaseSummary.step.includes('Resolve')
    ) {
      const hint = `Waiting for ${otherName}…`;
      // The caller gets the name of the seat being waited on.
      return hint;
    }
  }

  // Phase 1: both players choose a card secretly and at once (§4.1.1); the
  // slots say who has chosen.
  const seatedSlot = playCardSlots[side];
  const otherSlot = playCardSlots[getOtherPlayer(side)];

  // This seat has chosen and the other has not.
  if (seatedSlot.kind !== 'empty' && otherSlot.kind === 'empty') {
    const hint = `Waiting for ${otherName} to select a command card…`;
    return hint;
  }

  // The other seat has chosen face down and this one has not, so this
  // player is told the choice is theirs.
  if (seatedSlot.kind === 'empty' && otherSlot.kind === 'facedown') {
    const hint = `${otherName} has selected a card. ${seatedName} chooses from hand.`;
    return hint;
  }

  // This seat has chosen but the cards are not yet revealed (§4.1.2).
  if (
    seatedSlot.kind === 'facedown' ||
    (seatedSlot.kind === 'card' && seatedSlot.label === 'Selected')
  ) {
    const hint = `${seatedName} has selected a card. Waiting for the round to continue…`;
    return hint;
  }

  // Nothing is being waited on that the rail can name.
  return undefined;
}

export { waitHint };
