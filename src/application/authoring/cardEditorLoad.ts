import type { CardListItem } from '@classicalmoser/prevail-contracts';

/**
 * True while the form has nothing it can show yet.
 * A draft already parked in the editor session is ready, so neither query blocks.
 * A catalog row with a null version is a new card: there is no stored version to wait for.
 * Otherwise the form waits on the catalog, then on the version query.
 */
// TODO(composition): this file's three decisions are pure and specced but sit in application beside the hook that calls them; they are rules about what the editor form shows and belong with the draft rules in @authoring. Settle by moving them with their spec.
function cardEditorIsLoading(args: {
  /** The card in the route; none means the form is idle. */
  cardId: string | undefined;
  /** Whether the author has a draft parked for this card. */
  hasSession: boolean;
  /** Whether the catalog of cards is still on its way. */
  catalogLoading: boolean;
  /** The catalog's row for this card, if it has one. */
  listItem: CardListItem | undefined;
  /** Whether the stored version is still on its way. */
  versionLoading: boolean;
}): boolean {
  // No card is chosen, so nothing is being waited on.
  if (args.cardId === undefined) {
    return false;
  }

  // The author's own draft is ready the moment the page opens.
  if (args.hasSession) {
    return false;
  }

  // The catalog says whether the card exists and has a version.
  if (args.catalogLoading) {
    return true;
  }

  // An unlisted id is a failure to show, and a new card has no stored
  // version to wait for, so the form is not loading in either case.
  if (args.listItem === undefined || args.listItem.version === null) {
    return false;
  }

  // The card exists and has a version: the form waits for its body.
  return args.versionLoading;
}

/**
 * The load failure to show, or undefined when the editor can continue.
 * Catalog failure wins, then a missing catalog row, then a version failure.
 * The two message strings are the only difference between command and unit cards.
 */
function cardEditorLoadError(args: {
  /** Whether the catalog request failed. */
  catalogIsError: boolean;
  /** The server's words for a catalog failure, if it gave any. */
  catalogErrorMessage: string | undefined;
  /** What to say of a catalog failure when the server gave no words. */
  catalogMissingMessage: string;
  /** The card in the route; none means there is nothing to fail. */
  cardId: string | undefined;
  /** Whether the catalog is still on its way. */
  catalogLoading: boolean;
  /** The catalog's row for this card, if it has one. */
  listItem: CardListItem | undefined;
  /** What to say when the catalog has no such card. */
  notFoundMessage: string;
  /** Whether the stored version request failed. */
  versionIsError: boolean;
  /** The server's words for a version failure, if it gave any. */
  versionErrorMessage: string | undefined;
  /** What to say of a version failure when the server gave no words. */
  versionMissingMessage: string;
}): string | undefined {
  // Without the catalog nothing else can be known, so its failure leads.
  if (args.catalogIsError) {
    const message = args.catalogErrorMessage ?? args.catalogMissingMessage;
    return message;
  }

  // The catalog loaded and does not list the card: the link is stale or wrong.
  if (
    args.cardId !== undefined &&
    !args.catalogLoading &&
    args.listItem === undefined
  ) {
    return args.notFoundMessage;
  }

  // The card is listed but its stored body could not be fetched.
  if (args.versionIsError) {
    const message = args.versionErrorMessage ?? args.versionMissingMessage;
    return message;
  }

  // Nothing is wrong, so the form is shown.
  return undefined;
}

/**
 * Identity of the published face, for the preview thumbnail.
 * No version on the catalog row means the card has never been published.
 * The name falls back to the draft, then to a caller-supplied label.
 */
function publishedCardFace(args: {
  item: CardListItem | undefined;
  draftName: string | undefined;
  fallbackName: string;
}): { id: string; version: string; name: string } | undefined {
  const item = args.item;

  // A card never published has no face to preview, so the thumbnail is hidden.
  if (item === undefined || item.version === null) {
    return undefined;
  }

  // The listed name wins; a card the author is still naming shows the draft's.
  const name = item.name ?? args.draftName ?? args.fallbackName;
  const face = { id: item.id, version: item.version, name };
  // The caller gets the id, version and name the thumbnail is fetched by.
  return face;
}

export { cardEditorIsLoading, cardEditorLoadError, publishedCardFace };
