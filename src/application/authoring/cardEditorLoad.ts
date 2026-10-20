import type { CardListItem } from '@classicalmoser/prevail-contracts';

/**
 * True while the form has nothing it can show yet.
 * A draft already parked in the editor session is ready, so neither query blocks.
 * A catalog row with a null version is a new card: there is no stored version to wait for.
 * Otherwise the form waits on the catalog, then on the version query.
 */
function cardEditorIsLoading(args: {
  cardId: string | undefined;
  hasSession: boolean;
  catalogLoading: boolean;
  listItem: CardListItem | undefined;
  versionLoading: boolean;
}): boolean {
  if (args.cardId === undefined) {
    return false;
  }
  if (args.hasSession) {
    return false;
  }
  if (args.catalogLoading) {
    return true;
  }
  if (args.listItem === undefined || args.listItem.version === null) {
    return false;
  }
  return args.versionLoading;
}

/**
 * The load failure to show, or undefined when the editor can continue.
 * Catalog failure wins, then a missing catalog row, then a version failure.
 * The two message strings are the only difference between command and unit cards.
 */
function cardEditorLoadError(args: {
  catalogIsError: boolean;
  catalogErrorMessage: string | undefined;
  catalogMissingMessage: string;
  cardId: string | undefined;
  catalogLoading: boolean;
  listItem: CardListItem | undefined;
  notFoundMessage: string;
  versionIsError: boolean;
  versionErrorMessage: string | undefined;
  versionMissingMessage: string;
}): string | undefined {
  if (args.catalogIsError) {
    const message = args.catalogErrorMessage ?? args.catalogMissingMessage;
    return message;
  }
  if (
    args.cardId !== undefined &&
    !args.catalogLoading &&
    args.listItem === undefined
  ) {
    return args.notFoundMessage;
  }
  if (args.versionIsError) {
    const message = args.versionErrorMessage ?? args.versionMissingMessage;
    return message;
  }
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
  if (item === undefined || item.version === null) {
    return undefined;
  }
  const name = item.name ?? args.draftName ?? args.fallbackName;
  const face = { id: item.id, version: item.version, name };
  return face;
}

export { cardEditorIsLoading, cardEditorLoadError, publishedCardFace };
