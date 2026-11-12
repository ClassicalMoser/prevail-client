import type {
  CommandCard,
  UnitType,
} from '@classicalmoser/prevail-rules/domain';

/**
 * Caption under a command card face. Initiative and cost are the facts
 * a player uses when browsing and when building an army.
 */
const commandCardFaceDetail = (card: CommandCard): string => {
  const detail = `Initiative ${card.initiative} · ${card.cost} cost`;
  return detail;
};

/** Caption under a unit card face. */
const unitCardFaceDetail = (unit: UnitType): string => {
  const detail = `${unit.cost} cost · morale ${unit.morale}`;
  return detail;
};

/** Caption for a unit already in an army, including how many copies. */
const unitRosterFaceDetail = (unit: UnitType, count: number): string => {
  const detail = `${unitCardFaceDetail(unit)} · ×${count}`;
  return detail;
};

export { commandCardFaceDetail, unitCardFaceDetail, unitRosterFaceDetail };
