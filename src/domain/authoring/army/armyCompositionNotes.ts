import type { ArmyBudgetProjection } from './projectArmyBudget';

/**
 * One composition requirement as the roster shows it.
 * `text` is what the eye reads ("Cost 40/50"); `label` is the same with its
 * state in words, for assistive technology, so met and unmet are not told
 * apart by ink alone.
 */
interface ArmyCompositionNote {
  key: string;
  text: string;
  label: string;
  met: boolean;
}

const note = (
  key: string,
  name: string,
  figures: { value: number; bound: string; spoken: string },
  met: boolean,
  spokenName: string = name,
): ArmyCompositionNote => {
  const state = met ? 'met' : 'not met';
  const composed: ArmyCompositionNote = {
    key,
    text: `${name} ${figures.value}/${figures.bound}`,
    label: `${spokenName} ${figures.value} ${figures.spoken}, ${state}`,
    met,
  };
  return composed;
};

/**
 * The requirements in force for the projection's mode, in the order the roster
 * lists them. A rule the mode does not set is left out.
 */
function armyCompositionNotes(
  budget: ArmyBudgetProjection,
): ArmyCompositionNote[] {
  const { rules, satisfied } = budget;
  const notes: ArmyCompositionNote[] = [];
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
  return notes;
}

export { type ArmyCompositionNote, armyCompositionNotes };
