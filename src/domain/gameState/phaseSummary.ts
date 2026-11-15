import type { GameState } from '@classicalmoser/prevail-rules/domain';

// TODO(composition): `phaseLabel` and its two tables are player-facing labels
// living in `gameState`; `@labels` exists for these.
/** Safe phase readout; never calls `getExpectedEvent` (throws when phase is `'none'`). */
type PhaseSummary =
  | { kind: 'none' }
  | { kind: 'phase'; phase: string; step: string };

// TODO(wrong): these keys are `string`, not the rules' `Phase`, and two are not
// phases there: `resolveRanged` and `setup` (prevail-rules `phases` are
// playCards, moveCommanders, issueCommands, resolveMelee, cleanup; ranged
// attacks resolve inside issueCommands, §4.3). What would settle it: type the
// table as `Record<Phase, string>` and drop what is not a phase.
// The names the table gives are the rulebook's phase names (§4.1–§4.5).
const PHASE_LABELS: Record<string, string> = {
  playCards: 'Play cards',
  issueCommands: 'Issue commands',
  resolveMelee: 'Melee',
  resolveRanged: 'Ranged',
  moveCommanders: 'Commanders',
  cleanup: 'Cleanup',
  setup: 'Setup',
};

// TODO(wrong): almost none of these keys is a step the rules package has.
// The real steps are `chooseCards`, `revealCards`, `assignInitiative`,
// `moveFirstCommander`, `firstPlayerIssueCommands`, `firstPlayerResolveRally`
// and the like; only `resolveMelee` and `complete` match. Every other step
// falls through to `titleCaseCamel`, so this table is mostly dead. What would
// settle it: key it by each phase's step type and label every step.
const STEP_LABELS: Record<string, string> = {
  chooseCard: 'Choose card',
  reveal: 'Reveal',
  commit: 'Commit',
  resolveMelee: 'Resolve',
  complete: 'Complete',
  issue: 'Issue',
  move: 'Move',
  ranged: 'Attack',
  rout: 'Rout',
  rally: 'Rally',
  retreat: 'Retreat',
};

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

// TODO(wrong): a guess at words for a key the tables lack. DESIGN names "a
// fallback that paints something plausible when the real value is missing" as
// a fault hidden as a feature. With the tables keyed by the rules' types this
// function is not needed. Only `phaseLabel` calls it.
function titleCaseCamel(value: string): string {
  // A camelCase key is split before each capital, so words come apart.
  const spaced = value.replaceAll(/(?<capital>[A-Z])/gu, ' $<capital>');

  // The first letter is capitalised so the result reads as a title.
  const titled = spaced.replace(/^./u, (character) => character.toUpperCase());

  // The caller gets spaced words, not a key.
  return titled;
}

/**
 * Player-facing phase line.
 * Known phase and step keys use the table. An unknown key is spaced from camelCase
 * so a new rules step still reads as words.
 */
function phaseLabel(summary?: PhaseSummary): string {
  // No game state yet: the header shows a dash rather than a phase.
  if (summary === undefined) {
    const missing = '—';

    // The caller gets a placeholder.
    return missing;
  }

  // The game exists but no phase has begun.
  if (summary.kind === 'none') {
    const preparing = 'Preparing';

    // The caller gets the word for "before the first phase".
    return preparing;
  }

  // The player reads the phase and the step within it, so they know what the
  // table is waiting for.
  const phase = PHASE_LABELS[summary.phase] ?? titleCaseCamel(summary.phase);
  const step = STEP_LABELS[summary.step] ?? titleCaseCamel(summary.step);
  const label = `${phase} · ${step}`;

  // The caller gets the line the header shows, "Play cards · Reveal".
  return label;
}

export { type PhaseSummary, phaseSummaryFromState, phaseLabel };
