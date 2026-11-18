import type {
  CardListItem,
  CertificationResults,
} from '@classicalmoser/prevail-contracts';
import type {
  CommandCard,
  UnitType,
} from '@classicalmoser/prevail-rules/domain';

/**
 * One kind of card as the server keeps it: the listing, the current versions,
 * one or several by id, a stored card unparsed, and the author's drafting,
 * publishing, certifying, clearing and previewing. The same ten calls for unit
 * and command cards, typed by the card.
 */
// Implemented by `createCardCatalogAdapter` in
// `@infrastructure/server/adapters`; called by the card queries, the card
// editors and the play session. A rejected call throws a `RouteResponseError`.
interface CardCatalog<TCard> {
  /** Catalog rows, including drafts the caller may open. */
  getAll: () => Promise<CardListItem[]>;
  /** Current published cards. */
  getCurrent: () => Promise<TCard[]>;
  /** One card, draft or published, by id. */
  getById: (id: string) => Promise<TCard>;
  /**
   * Stored version body, including a card the current schema rejects.
   * Authoring recovers a draft from this. Play keeps using {@link getCurrent}.
   */
  getStoredById: (id: string) => Promise<unknown>;
  /** The cards for `ids`, in the order the server returns them. */
  getByIds: (ids: readonly string[]) => Promise<TCard[]>;
  /** Open an empty draft. Returns its id. */
  createDraft: () => Promise<string>;
  /** Publish `card` as the next version. Returns the stored card. */
  publishVersion: (card: TCard) => Promise<TCard>;
  /** Certify the latest version of each card of this kind. */
  certifyLatest: () => Promise<CertificationResults>;
  /** Delete drafts that were never given content. */
  deleteEmpty: () => Promise<void>;
  /** Render a preview image for an unsaved card. Returns a URL. */
  preview: (card: TCard) => Promise<string>;
}

/** The unit cards the server keeps. */
type UnitCards = CardCatalog<UnitType>;

/** The command cards the server keeps. */
type CommandCards = CardCatalog<CommandCard>;

export type { CardCatalog, CommandCards, UnitCards };
