import type { CardCatalog } from '@ports';
import {
  unwrapCreatedRouteResponsePromise,
  unwrapDeleteRouteResponsePromise,
  unwrapRouteResponsePromise,
} from '../http';
import type { CardResources } from '../resources';

/**
 * Port adapter: strips HTTP envelopes and surfaces plain domain types.
 * Application code sees the card or a thrown {@link RouteResponseError}, not
 * `{ data } | { message }`.
 */
// Implements the `UnitCards` and `CommandCards` ports over one kind of card's
// routes of
// `prevail-contracts`, hiding `fetch`. A refusal is a thrown
// `RouteResponseError` with the server's message; a body that fails the
// route's schema throws the parse error.
export function createCardCatalogAdapter<TCard>(
  resources: CardResources<TCard>,
): CardCatalog<TCard> {
  return {
    // Every card, as list items.
    getAll: () => unwrapRouteResponsePromise(resources.getAll()),
    // The latest version of each card.
    getCurrent: () => unwrapRouteResponsePromise(resources.getCurrent()),
    // One card, parsed with the contract's schema.
    getById: (id) => unwrapRouteResponsePromise(resources.getById({ id })),
    // One card, unparsed, so an outdated card can still be opened and repaired.
    getStoredById: (id) =>
      unwrapRouteResponsePromise(resources.getStoredById({ id })),
    // The ids are copied because the contract's body wants a mutable list.
    getByIds: (ids) =>
      unwrapRouteResponsePromise(resources.getByIds({ ids: [...ids] })),
    // A new blank card; resolves to its id.
    createDraft: () =>
      unwrapCreatedRouteResponsePromise(resources.createEmpty()),
    // Publishing saves the card as a new version.
    publishVersion: (card) =>
      unwrapCreatedRouteResponsePromise(resources.createVersion(card)),
    // Rechecks which cards pass certification.
    certifyLatest: () =>
      unwrapRouteResponsePromise(resources.updateCertifications()),
    // Clears blank cards; resolves on 204.
    deleteEmpty: () =>
      unwrapDeleteRouteResponsePromise(resources.deleteEmpty()),
    // The card's image as SVG text.
    preview: (card) => unwrapRouteResponsePromise(resources.preview(card)),
  };
}
