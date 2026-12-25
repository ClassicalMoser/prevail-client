import { buildList, drawListTaste } from '@classicalmoser/prevail-rules/bot';
import type {
  Army,
  CommandCard,
  GameModeName,
  RandomSource,
  UnitType,
} from '@classicalmoser/prevail-rules/domain';

/**
 * How many tastes it tries at most. A taste now and then asks for an army the
 * catalog cannot make legal (about one in a hundred Epic lists from the
 * sample catalog, none in Mini or Standard), so one refusal is not the end.
 */
const TASTES_TRIED = 8;

/** What `generatedArmy` builds from. */
interface GenerateArmyQuery {
  /** The draft whose units and cards are replaced; its id and name stay. */
  army: Army;
  /** The army type the list is built for (§3.1.3). */
  mode: GameModeName;
  /** The published unit types to choose from. */
  unitTypes: readonly UnitType[];
  /** The published command cards to choose from. */
  cards: readonly CommandCard[];
  /** Where the draws come from. */
  random: RandomSource;
}

/**
 * The draft with a new legal list for the mode in place of its units and
 * cards: the rules' list builder, to a taste drawn at random, so each call
 * gives a different kind of army. Undefined when no taste tried could be
 * built from this catalog, and the caller leaves the draft alone.
 */
// Called by `useArmyEditor` when the author asks for a generated army.
function generatedArmy(query: GenerateArmyQuery): Army | undefined {
  const { army, cards, mode, random, unitTypes } = query;
  const catalog = { cards, unitTypes };

  // A fresh taste each time: the builder throws when a taste cannot be met
  // within the mode's limits, and the next taste is tried.
  for (let attempt = 0; attempt < TASTES_TRIED; attempt += 1) {
    const taste = drawListTaste(random);
    try {
      const built = buildList(catalog, taste, random, mode, army.name);
      const next: Army = {
        ...army,
        commandCards: built.army.commandCards,
        units: built.army.units,
      };

      // The caller gets the same army, by id and name, holding the new list.
      return next;
    } catch {
      // This taste asked for more than the catalog holds.
    }
  }

  // No taste tried made a legal list.
  return undefined;
}

export { type GenerateArmyQuery, generatedArmy };
