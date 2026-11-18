import { getSubstepsInProgress } from '@classicalmoser/prevail-rules/domain';
import type {
  EngagementType,
  GameState,
  Phase,
  PhaseStepRecord,
  PhaseStepsByPhase,
  SubstepState,
} from '@classicalmoser/prevail-rules/domain';

// TODO(composition): `phaseLabel` and its two tables are player-facing labels
// living in `gameState`; `@labels` exists for these.
// The names the table gives are the rulebook's phase names (§4.1–§4.5).
const PHASE_LABELS: Record<Phase, string> = {
  playCards: 'Play cards',
  moveCommanders: 'Commanders',
  issueCommands: 'Issue commands',
  resolveMelee: 'Melee',
  cleanup: 'Cleanup',
};

// Every step of every phase, keyed by the rules' own steps, so a step the
// rules add or drop is a type error here. The words say what the table is
// doing in that step; the first player holds initiative (§4.1.5).
const STEP_LABELS: PhaseStepRecord<string> = {
  playCards: {
    chooseCards: 'Choose cards',
    assignInitiative: 'Initiative',
    complete: 'Complete',
  },
  moveCommanders: {
    moveFirstCommander: 'First player moves',
    moveSecondCommander: 'Second player moves',
    complete: 'Complete',
  },
  issueCommands: {
    firstPlayerIssueCommands: 'First player issues',
    firstPlayerResolveCommands: 'First player resolves',
    secondPlayerIssueCommands: 'Second player issues',
    secondPlayerResolveCommands: 'Second player resolves',
    complete: 'Complete',
  },
  resolveMelee: {
    resolveMelee: 'Resolve',
    complete: 'Complete',
  },
  cleanup: {
    discardPlayedCards: 'Discard played cards',
    firstPlayerChooseRally: 'First player rallies',
    firstPlayerResolveRally: 'First player rallies',
    secondPlayerChooseRally: 'Second player rallies',
    secondPlayerResolveRally: 'Second player rallies',
    complete: 'Complete',
  },
};

/**
 * The words for one step of one phase, read from the table. Takes the rules'
 * phase state whole, since it keeps each phase with its own steps.
 */
function stepLabel<P extends Phase>(at: {
  phase: P;
  step: PhaseStepsByPhase[P];
}): string {
  const label = STEP_LABELS[at.phase][at.step];
  return label;
}

// The words for each kind of engagement (§6.1), by the side it strikes.
const ENGAGEMENT_LABELS: Record<EngagementType, string> = {
  front: 'Front engagement',
  flank: 'Flank engagement',
  rear: 'Rear engagement',
};

/**
 * The words for one substep in progress, as the header shows it after the
 * step. Every substep the rules have is named here, so one they add is a type
 * error until it has words.
 */
function substepLabel(substep: SubstepState): string {
  switch (substep.substepType) {
    case 'commandResolution': {
      // The order being carried out: a move (§4.3.10) or a shot (§4.3.11).
      return substep.commandResolutionType === 'movement'
        ? 'Movement'
        : 'Ranged attack';
    }
    case 'meleeResolution': {
      // The melee being fought, by its space (§4.4).
      return `Melee at ${substep.location}`;
    }
    case 'rallyResolution': {
      return 'Rally';
    }
    case 'engagementResolution': {
      return ENGAGEMENT_LABELS[
        substep.engagementResolutionState.engagementType
      ];
    }
    case 'attackApply': {
      // An attack's result being applied to the unit it struck (§7.5).
      return 'Attack result';
    }
    case 'reverse': {
      return 'Reverse';
    }
    case 'retreat': {
      return 'Retreat';
    }
    case 'rout': {
      return 'Rout';
    }
    default: {
      const unreachable: never = substep;
      return unreachable;
    }
  }
}

/**
 * Player-facing phase line, from the tables keyed by the rules' phases and
 * steps, then each substep the rules have in progress, outermost first, so
 * the player can tell what the rail is asking about.
 */
function phaseLabel(state?: GameState): string {
  // No game state yet: the header shows a dash rather than a phase.
  if (state === undefined) {
    const missing = '—';

    // The caller gets a placeholder.
    return missing;
  }

  // The game exists but no phase has begun.
  const phaseState = state.currentRoundState.currentPhaseState;
  if (phaseState === 'none') {
    const preparing = 'Preparing';

    // The caller gets the word for "before the first phase".
    return preparing;
  }

  // The player reads the phase, the step within it, and where play stands
  // inside the step.
  const parts = [
    PHASE_LABELS[phaseState.phase],
    stepLabel(phaseState),
    ...getSubstepsInProgress(state).map(substepLabel),
  ];
  const label = parts.join(' · ');

  // The caller gets the line the header shows, such as
  // "Issue commands · First player resolves · Movement · Front engagement".
  return label;
}

export { phaseLabel, substepLabel };
