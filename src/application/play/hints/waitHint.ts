import type {
  Command,
  LegalPlayerChoiceOptions,
  PlayerSide,
} from '@classicalmoser/prevail-rules/domain';
import type { GameOutcome, PhaseSummary } from '@application/gameState';
import { playerSideLabel } from '@application/gameState';
import type { PlayCardSlotsView } from '../stateViews/playVisibility';
import { formatCommandLabel, oppositeSide } from '../stateViews/playVisibility';

function waitHint(args: {
  options: LegalPlayerChoiceOptions | undefined;
  side: PlayerSide | undefined;
  phaseSummary: PhaseSummary | undefined;
  remaining: Partial<Record<PlayerSide, Command[]>> | undefined;
  playCardSlots: PlayCardSlotsView;
  outcome?: GameOutcome;
}): string | undefined {
  const { options, side, phaseSummary, remaining, playCardSlots, outcome } =
    args;
  if (outcome !== undefined && outcome.status !== 'ongoing') {
    return undefined;
  }
  if (options !== undefined) {
    return undefined;
  }
  if (side === undefined) {
    return undefined;
  }
  const seatedName = playerSideLabel(side);
  const otherName = playerSideLabel(oppositeSide(side));
  if (
    phaseSummary !== undefined &&
    phaseSummary.kind === 'phase' &&
    phaseSummary.phase === 'issueCommands'
  ) {
    const seatedRemaining = remaining?.[side] ?? [];
    if (phaseSummary.step.includes('Resolve') && seatedRemaining.length > 0) {
      const commands = seatedRemaining.map((command) =>
        formatCommandLabel(command),
      );
      const list = commands.join(', ');
      const hint = `Waiting for ${otherName} to finish resolving — then ${seatedName} issues: ${list}`;
      return hint;
    }
    if (
      phaseSummary.step.includes('Issue') ||
      phaseSummary.step.includes('Resolve')
    ) {
      const hint = `Waiting for ${otherName}…`;
      return hint;
    }
  }
  const seatedSlot = playCardSlots[side];
  const otherSlot = playCardSlots[oppositeSide(side)];
  if (seatedSlot.kind !== 'empty' && otherSlot.kind === 'empty') {
    const hint = `Waiting for ${otherName} to select a command card…`;
    return hint;
  }
  if (seatedSlot.kind === 'empty' && otherSlot.kind === 'facedown') {
    const hint = `${otherName} has selected a card. ${seatedName} chooses from hand.`;
    return hint;
  }
  if (
    seatedSlot.kind === 'facedown' ||
    (seatedSlot.kind === 'card' && seatedSlot.label === 'Selected')
  ) {
    const hint = `${seatedName} has selected a card. Waiting for the round to continue…`;
    return hint;
  }
  return undefined;
}

export { waitHint };
