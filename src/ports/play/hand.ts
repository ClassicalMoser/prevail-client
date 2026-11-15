import type {
  CommandCard,
  UnitType,
} from '@classicalmoser/prevail-rules/domain';

/**
 * One command card in the seat's hand strip.
 * Highlight is UI state from the current selection.
 */
interface PlayHandCardView {
  /** The rules' card, shown by the hand strip. */
  card: CommandCard;
  /** Whether the card may be picked now, is picked, or is neither. */
  highlight: 'legal' | 'selected' | 'none';
}

/**
 * One unit-type group in the setup strip.
 * `unitType` is the rules object. Counts and labels are UI.
 * Selection is by `unitType.id`; application resolves the next instance.
 */
interface PlaySetupUnitGroup {
  /** The rules' unit type this group stands for. */
  unitType: UnitType;
  /** Units of this type still to deploy. */
  remaining: number;
  /** Units of this type in the army. */
  total: number;
  /** The count as the strip words it, such as "2/3". */
  countLabel: string;
  /**
   * The accessible name of the button that selects the next unit of this type.
   */
  selectLabel: string;
  /** Whether the unit in hand is of this type. */
  selected: boolean;
}

export type { PlayHandCardView, PlaySetupUnitGroup };
