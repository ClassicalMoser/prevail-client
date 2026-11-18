import { recoverCommandCardDraft, recoverUnitCardDraft } from '@authoring';
import type {
  RecoveredCommandCardDraft,
  RecoveredUnitCardDraft,
} from '@authoring';
import type {
  CommandCard,
  UnitType,
} from '@classicalmoser/prevail-rules/domain';
import type { CardCatalog } from '@ports';
import { useCommandCards, useUnitCards } from '@application/serverPortsContext';
import { commandCardKeys, unitCardKeys } from '../keys';
import type { CardKeys } from '../keys';

/**
 * What the card queries and mutations need to know of one kind of card: its
 * keys, its port, and how a stored card is recovered for editing. The queries
 * are one set, made per kind by passing `unitCardQueries` or
 * `commandCardQueries`, as `useCardEditor` takes a `CardEditorKind`.
 */
interface CardQueryKind<TCard, TRecovered> {
  /** The kind's query keys. */
  keys: CardKeys;
  /** The kind's port, read from context under the provider tree. */
  useCatalog: () => CardCatalog<TCard>;
  /** Recovers a stored card for editing, even one the schema now refuses. */
  recover: (stored: unknown, id: string) => TRecovered;
}

/** Unit cards, for the card queries and mutations. */
const unitCardQueries: CardQueryKind<UnitType, RecoveredUnitCardDraft> = {
  keys: unitCardKeys,
  useCatalog: useUnitCards,
  recover: recoverUnitCardDraft,
};

/** Command cards, for the card queries and mutations. */
const commandCardQueries: CardQueryKind<
  CommandCard,
  RecoveredCommandCardDraft
> = {
  keys: commandCardKeys,
  useCatalog: useCommandCards,
  recover: recoverCommandCardDraft,
};

export { type CardQueryKind, commandCardQueries, unitCardQueries };
