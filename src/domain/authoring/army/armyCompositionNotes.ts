import type { ArmyBudgetProjection } from './projectArmyBudget';

/**
 * One composition requirement as the roster shows it.
 * `text` is what the eye reads ("Cost 40/50"); `label` is the same with its
 * state in words, for assistive technology, so met and unmet are not told
 * apart by ink alone.
 */
// Written by `armyCompositionNotes`; read by the composition panel, one row each.
interface ArmyCompositionNote {
  /** Identifies the row, so a changed figure updates it rather than replacing it. */
  key: string;
  /** The figure as the eye reads it. */
  text: string;
  /** The figure with its state in words, for a screen reader. */
  label: string;
  /** The army satisfies this requirement now. */
  met: boolean;
}

// One row: a requirement's name and its figure against the bound, with the
// state spoken. Only `armyCompositionNotes` calls it.
const note = (
  key: string,
  name: string,
  figures: { value: number; bound: string; spoken: string },
  met: boolean,
  spokenName: string = name,
): ArmyCompositionNote => {
  // The state is said in words so met and unmet are not told apart by colour.
  const state = met ? 'met' : 'not met';
  const composed: ArmyCompositionNote = {
    key,
    text: `${name} ${figures.value}/${figures.bound}`,
    label: `${spokenName} ${figures.value} ${figures.spoken}, ${state}`,
    met,
  };

  // The caller gets the row's text, spoken label and state.
  return composed;
};

/**
 * The requirements in force for the projection's mode, in the order the roster
 * lists them. A rule the mode does not set is left out.
 *
 * Total. Caller: the composition panel, which shows the author what the army
 * still needs before a mode accepts it (§3.1.3).
 */
function armyCompositionNotes(
  budget: ArmyBudgetProjection,
): ArmyCompositionNote[] {
  const { rules, satisfied } = budget;
  const notes: ArmyCompositionNote[] = [];

  // Total cost (units and cards) has a ceiling in every mode but the tutorial
  // (§3.1.3).
  if (rules.maxArmyCost !== null) {
    notes.push(
      note(
        'cost',
        'Cost',
        {
          value: budget.totalCost,
          bound: `${rules.maxArmyCost}`,
          spoken: `of at most ${rules.maxArmyCost}`,
        },
        satisfied.cost,
      ),
    );
  }
  // Total Morale has a floor, so the army cannot be cheap and worthless (§3.1.6).
  if (rules.minMoraleValue !== null) {
    notes.push(
      note(
        'morale',
        'Morale',
        {
          value: budget.totalMorale,
          bound: `${rules.minMoraleValue}+`,
          spoken: `of at least ${rules.minMoraleValue}`,
        },
        satisfied.morale,
      ),
    );
  }
  // The number of different unit types is capped in every mode (§3.1.3).
  notes.push(
    note(
      'unitTypes',
      'Types',
      {
        value: budget.unitTypeSlotsUsed,
        bound: `${budget.unitTypeSlotsMax}`,
        spoken: `of at most ${budget.unitTypeSlotsMax}`,
      },
      satisfied.unitTypes,
    ),
  );
  // The hand size is fixed where the mode fixes it (§3.1.3); the tutorial
  // allows any.
  if (budget.commandCardMax !== undefined) {
    notes.push(
      note(
        'commands',
        'Commands',
        {
          value: budget.commandCardCount,
          bound: `${budget.commandCardMax}`,
          spoken: `of ${budget.commandCardMax}`,
        },
        satisfied.commandTotal,
      ),
    );
  }
  // Cards must be spread evenly over initiative values 1 to 4 (§3.1.7), so
  // each value gets a row. This one is spoken as "Initiative", not "Init".
  if (rules.cardsPerInitiative !== null) {
    for (const [initiative, count] of Object.entries(
      budget.cardsByInitiative,
    )) {
      notes.push(
        note(
          `initiative-${initiative}`,
          `Init ${initiative}:`,
          {
            value: count,
            bound: `${rules.cardsPerInitiative}`,
            spoken: `of ${rules.cardsPerInitiative} cards`,
          },
          satisfied.byInitiative[Number(initiative)] === true,
          `Initiative ${initiative}:`,
        ),
      );
    }
  }

  // The caller gets one row per requirement the mode sets, in display order.
  return notes;
}

export { type ArmyCompositionNote, armyCompositionNotes };
