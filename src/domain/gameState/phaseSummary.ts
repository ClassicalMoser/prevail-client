import type {
  GameState,
  Phase,
  PhaseState,
  PhaseStep,
  PhaseStepRecord,
  PhaseStepsByPhase,
} from '@classicalmoser/prevail-rules/domain';

// TODO(composition): `phaseLabel` and its two tables are player-facing labels
// living in `gameState`; `@labels` exists for these.
/** Safe phase readout; never calls `getExpectedEvent` (throws when phase is `'none'`). */
type PhaseSummary =
  | { kind: 'none' }
  | { kind: 'phase'; phase: Phase; step: PhaseStep };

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

/**
 * The phase and step of the round now in play, as plain strings. Total:
 * before play starts the round has no phase and the answer is `none`.
 * Callers: `application/gameState/projections` and `useBotVsBotTable`, which
 * hand it to `phaseLabel`.
 */
function phaseSummaryFromState(state: GameState): PhaseSummary {
  // Before the first phase begins there is nothing to show, and asking the
  // rules for an expected event here would throw.
  const phaseState = state.currentRoundState.currentPhaseState;
  if (phaseState === 'none') {
    const summary: PhaseSummary = { kind: 'none' };

    // The caller gets "not started".
    return summary;
  }

  // A round runs five phases in order (§4); the player is told which, and
  // which step of it.
  const summary: PhaseSummary = {
    kind: 'phase',
    phase: phaseState.phase,
    step: phaseState.step,
  };

  // The caller gets the phase and step to label.
  return summary;
}

/**
 * Player-facing phase line, from the tables keyed by the rules' phases and
 * steps. Reads the round's phase state as the rules hold it.
 */
function phaseLabel(phaseState?: PhaseState | 'none'): string {
  // No game state yet: the header shows a dash rather than a phase.
  if (phaseState === undefined) {
    const missing = '—';

    // The caller gets a placeholder.
    return missing;
  }

  // The game exists but no phase has begun.
  if (phaseState === 'none') {
    const preparing = 'Preparing';

    // The caller gets the word for "before the first phase".
    return preparing;
  }

  // The player reads the phase and the step within it, so they know what the
  // table is waiting for.
  const phase = PHASE_LABELS[phaseState.phase];
  const step = stepLabel(phaseState);
  const label = `${phase} · ${step}`;

  // The caller gets the line the header shows, "Play cards · Choose cards".
  return label;
}

export { type PhaseSummary, phaseSummaryFromState, phaseLabel };
