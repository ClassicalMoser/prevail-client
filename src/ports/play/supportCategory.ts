/**
 * One kind of unit support the rallying hand sums to, as the rail shows it.
 * The hand's cards are added up by kind, so a category is a budget of places,
 * not a card. `id` is the key the rail sends back to select it.
 */
interface PlaySupportCategory {
  id: string;
  /** What the category covers, with its budget: "Formation ×4". */
  label: string;
  /** The finished button text, label and fill: "Formation ×4 · 1 of 2". */
  text: string;
  /** Places already given to a unit. */
  filled: number;
  /** Places the hand adds up to for this kind. */
  places: number;
  /** The kind the next unit click assigns to. */
  active: boolean;
}

export type { PlaySupportCategory };
