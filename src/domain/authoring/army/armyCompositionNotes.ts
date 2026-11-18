import { LEGAL_INITIATIVES } from '@classicalmoser/prevail-rules/domain';
import type { ArmyCompositionStatus } from '@classicalmoser/prevail-rules/domain';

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
 * The requirements in force for the army's mode, in the order the roster
 * lists them, read from the rules' `getArmyCompositionStatus`. A limit the
 * mode does not set is left out.
 *
 * Total. Caller: the composition panel, which shows the author what the army
 * still needs before a mode accepts it (§3.1.3).
 */
function armyCompositionNotes(
  status: ArmyCompositionStatus,
): ArmyCompositionNote[] {
  const { cost, morale, unitTypeCount, cardsPerInitiative } = status;
  const notes: ArmyCompositionNote[] = [];

  // Total cost (units and cards) has a ceiling in every mode but the tutorial
  // (§3.1.3).
  if (cost.limit !== null) {
    notes.push(
      note(
        'cost',
        'Cost',
        {
          value: cost.value,
          bound: `${cost.limit}`,
          spoken: `of at most ${cost.limit}`,
        },
        cost.met,
      ),
    );
  }
  // Total Morale has a floor, so the army cannot be cheap and worthless (§3.1.6).
  if (morale.limit !== null) {
    notes.push(
      note(
        'morale',
        'Morale',
        {
          value: morale.value,
          bound: `${morale.limit}+`,
          spoken: `of at least ${morale.limit}`,
        },
        morale.met,
      ),
    );
  }
  // The number of different unit types is capped (§3.1.3).
  if (unitTypeCount.limit !== null) {
    notes.push(
      note(
        'unitTypes',
        'Types',
        {
          value: unitTypeCount.value,
          bound: `${unitTypeCount.limit}`,
          spoken: `of at most ${unitTypeCount.limit}`,
        },
        unitTypeCount.met,
      ),
    );
  }
  // Cards must be spread evenly over the initiative values (§3.1.7), which
  // fixes the hand's size; the tutorial sets no spread and allows any.
  const perInitiative = cardsPerInitiative.limit;
  if (perInitiative !== null) {
    const handSize = perInitiative * LEGAL_INITIATIVES.length;
    const cardCount = Object.values(cardsPerInitiative.value).reduce(
      (sum, count) => sum + count,
      0,
    );
    notes.push(
      note(
        'commands',
        'Commands',
        {
          value: cardCount,
          bound: `${handSize}`,
          spoken: `of ${handSize}`,
        },
        cardCount === handSize,
      ),
    );
  }
  // Each initiative value gets a row. This one is spoken as "Initiative", not
  // "Init".
  if (perInitiative !== null) {
    for (const initiative of LEGAL_INITIATIVES) {
      const count = cardsPerInitiative.value[initiative] ?? 0;
      notes.push(
        note(
          `initiative-${initiative}`,
          `Init ${initiative}:`,
          {
            value: count,
            bound: `${perInitiative}`,
            spoken: `of ${perInitiative} cards`,
          },
          // The rules judge the spread as a whole; a row is met when its
          // value holds exactly the mode's number.
          count === perInitiative,
          `Initiative ${initiative}:`,
        ),
      );
    }
  }

  // The caller gets one row per requirement the mode sets, in display order.
  return notes;
}

export { type ArmyCompositionNote, armyCompositionNotes };
