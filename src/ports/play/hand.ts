import type {
  CommandCard,
  UnitType,
} from '@classicalmoser/prevail-rules/domain';

/**
 * One command card in the seat's hand strip.
 * Highlight is UI state from the current selection.
 */
interface PlayHandCardView {
  card: CommandCard;
  highlight: 'legal' | 'selected' | 'none';
}

/**
 * One unit-type group in the setup strip.
 * `unitType` is the rules object. Counts and labels are UI.
 * Selection is by `unitType.id`; application resolves the next instance.
 */
interface PlaySetupUnitGroup {
  unitType: UnitType;
  remaining: number;
  total: number;
  countLabel: string;
  selectLabel: string;
  selected: boolean;
}

export type { PlayHandCardView, PlaySetupUnitGroup };
