import type { UnitCards } from '@ports';
import {
  unwrapCreatedRouteResponsePromise,
  unwrapDeleteRouteResponsePromise,
  unwrapRouteResponsePromise,
} from '../http';
import type { UnitCardResources } from '../resources';

/**
 * Port adapter: strips HTTP envelopes and surfaces plain domain types.
 * Application code sees `UnitType` or a thrown {@link RouteResponseError}, not
 * `{ data } | { message }`.
 */
// Implements the `UnitCards` port over the unit-card routes of
// `prevail-contracts`, hiding `fetch`. A refusal is a thrown
// `RouteResponseError` with the server's message; a body that fails the
// route's schema throws the parse error.
// TODO(composition): the same as `createCommandCardsAdapter`; see the mark there.
export function createUnitCardsAdapter(
  resources: UnitCardResources,
): UnitCards {
  return {
    // Every card, as list items.
    getAll: () => unwrapRouteResponsePromise(resources.getAllUnitCards()),
    // The latest version of each card.
    getCurrent: () =>
      unwrapRouteResponsePromise(resources.getCurrentUnitCards()),
    // One card, parsed with the contract's schema.
    getById: (id) =>
      unwrapRouteResponsePromise(resources.getUnitCardById({ id })),
    // One card, unparsed, so an outdated card can still be opened and repaired.
    getStoredById: (id) =>
      unwrapRouteResponsePromise(resources.getStoredUnitCardById({ id })),
    // The ids are copied because the contract's body wants a mutable list.
    getByIds: (ids) =>
      unwrapRouteResponsePromise(
        resources.getUnitCardsByIds({ ids: [...ids] }),
      ),
    // A new blank card; resolves to its id.
    createDraft: () =>
      unwrapCreatedRouteResponsePromise(resources.createEmptyUnitCard()),
    // Publishing saves the card as a new version.
    publishVersion: (card) =>
      unwrapCreatedRouteResponsePromise(resources.createUnitCardVersion(card)),
    // Rechecks which cards pass certification.
    certifyLatest: () =>
      unwrapRouteResponsePromise(resources.updateUnitCardCertifications()),
    // Clears blank cards; resolves on 204.
    deleteEmpty: () =>
      unwrapDeleteRouteResponsePromise(resources.deleteEmptyUnitCards()),
    // The card's image as SVG text.
    preview: (card) =>
      unwrapRouteResponsePromise(resources.previewUnitCard(card)),
  };
}
