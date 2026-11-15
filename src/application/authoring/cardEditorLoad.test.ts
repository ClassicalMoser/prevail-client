import type { CardListItem } from '@classicalmoser/prevail-contracts';
import {
  cardEditorIsLoading,
  cardEditorLoadError,
  publishedCardFace,
} from './cardEditorLoad';

// A published row with a name; the decisions read only its version and name,
// so one row stands for every card.
const item: CardListItem = {
  id: 'card-1',
  version: '3',
  name: 'Velites',
};

describe('cardEditorIsLoading, cardEditorLoadError and publishedCardFace functions', () => {
  it('does not block when the id is missing or a draft is already parked', () => {
    expect.hasAssertions();
    const noId = cardEditorIsLoading({
      cardId: undefined,
      hasSession: false,
      catalogLoading: true,
      listItem: undefined,
      versionLoading: true,
    });
    const parked = cardEditorIsLoading({
      cardId: 'card-1',
      hasSession: true,
      catalogLoading: true,
      listItem: undefined,
      versionLoading: true,
    });

    expect(noId).toBe(false);
    expect(parked).toBe(false);
  }, 1000);

  it('waits on the catalog, then on a published version', () => {
    expect.hasAssertions();
    const catalog = cardEditorIsLoading({
      cardId: 'card-1',
      hasSession: false,
      catalogLoading: true,
      listItem: undefined,
      versionLoading: false,
    });
    const unpublished = cardEditorIsLoading({
      cardId: 'card-1',
      hasSession: false,
      catalogLoading: false,
      listItem: { ...item, version: null },
      versionLoading: true,
    });
    const version = cardEditorIsLoading({
      cardId: 'card-1',
      hasSession: false,
      catalogLoading: false,
      listItem: item,
      versionLoading: true,
    });

    expect(catalog).toBe(true);
    expect(unpublished).toBe(false);
    expect(version).toBe(true);
  }, 1000);

  it('reports catalog failure before a missing row or a version failure', () => {
    expect.hasAssertions();
    const catalog = cardEditorLoadError({
      catalogIsError: true,
      catalogErrorMessage: 'down',
      catalogMissingMessage: 'Failed to load command cards.',
      cardId: 'card-1',
      catalogLoading: false,
      listItem: undefined,
      notFoundMessage: 'Command card not found.',
      versionIsError: true,
      versionErrorMessage: 'missing',
      versionMissingMessage: 'Failed to load command card.',
    });
    const missing = cardEditorLoadError({
      catalogIsError: false,
      catalogErrorMessage: undefined,
      catalogMissingMessage: 'Failed to load unit cards.',
      cardId: 'card-1',
      catalogLoading: false,
      listItem: undefined,
      notFoundMessage: 'Unit card not found.',
      versionIsError: false,
      versionErrorMessage: undefined,
      versionMissingMessage: 'Failed to load unit card.',
    });

    expect(catalog).toBe('down');
    expect(missing).toBe('Unit card not found.');
  }, 1000);

  it('names the published face and skips a card that has no version', () => {
    expect.hasAssertions();
    const face = publishedCardFace({
      item,
      draftName: 'Draft',
      fallbackName: 'Command card',
    });
    const unpublished = publishedCardFace({
      item: { ...item, version: null, name: null },
      draftName: 'Draft',
      fallbackName: 'Command card',
    });

    expect(face).toStrictEqual({
      id: 'card-1',
      version: '3',
      name: 'Velites',
    });
    expect(unpublished).toBeUndefined();
  }, 1000);
});
