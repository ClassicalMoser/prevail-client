import type {
  CommandCard,
  UnitType,
} from '@classicalmoser/prevail-rules/domain';

/**
 * Caption under a command card face. Initiative and cost are the facts
 * a player uses when browsing and when building an army.
 */
const commandCardFaceDetail = (card: CommandCard): string => {
  // Initiative decides who goes first (§4.1.3); cost is what the card takes
  // from an army's budget (§3.1). Both are what a player compares while browsing.
  const detail = `Initiative ${card.initiative} · ${card.cost} cost`;
  // The caller gets the one-line caption the card browser sets under a face.
  return detail;
};

/** Caption under a unit card face. */
const unitCardFaceDetail = (unit: UnitType): string => {
  // Cost is the army budget spent; morale is what a rout of this unit costs
  // its owner (§9.3). The other stats are on the face itself.
  const detail = `${unit.cost} cost · morale ${unit.morale}`;
  // The caller gets the one-line caption the card browser sets under a face.
  return detail;
};

/** Caption for a unit already in an army, including how many copies. */
// TODO(composition): nothing outside this file's own spec calls `unitRosterFaceDetail`, and `index.ts` does not export it. Searched src/ for the name. Settle by removing it with its spec, or by finding the army roster that should use it.
const unitRosterFaceDetail = (unit: UnitType, count: number): string => {
  // The copies are shown beside the cost and morale a roster row already needs.
  const detail = `${unitCardFaceDetail(unit)} · ×${count}`;
  // The caller gets the unit caption with its count of copies.
  return detail;
};

export { commandCardFaceDetail, unitCardFaceDetail, unitRosterFaceDetail };
