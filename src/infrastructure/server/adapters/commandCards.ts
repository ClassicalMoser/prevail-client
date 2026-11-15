import type { CommandCards } from '@ports';
import {
  unwrapCreatedRouteResponsePromise,
  unwrapDeleteRouteResponsePromise,
  unwrapRouteResponsePromise,
} from '../http';
import type { CommandCardResources } from '../resources';

/**
 * Port adapter: strips HTTP envelopes and surfaces plain domain types.
 * Application code sees `CommandCard` or a thrown {@link RouteResponseError}, not
 * `{ data } | { message }`.
 */
// Implements the `CommandCards` port over the command-card routes of
// `prevail-contracts`, hiding `fetch`. A refusal is a thrown
// `RouteResponseError` with the server's message; a body that fails the
// route's schema throws the parse error.
// TODO(composition): the same as `createUnitCardsAdapter` with the names changed. Compared: both files, member for member; only the resource set and the card type differ. One adapter over a resource set would settle it.
export function createCommandCardsAdapter(
  resources: CommandCardResources,
): CommandCards {
  return {
    // Every card, as list items.
    getAll: () => unwrapRouteResponsePromise(resources.getAllCommandCards()),
    // The latest version of each card.
    getCurrent: () =>
      unwrapRouteResponsePromise(resources.getCurrentCommandCards()),
    // One card, parsed with the contract's schema.
    getById: (id) =>
      unwrapRouteResponsePromise(resources.getCommandCardById({ id })),
    // One card, unparsed, so an outdated card can still be opened and repaired.
    getStoredById: (id) =>
      unwrapRouteResponsePromise(resources.getStoredCommandCardById({ id })),
    // The ids are copied because the contract's body wants a mutable list.
    getByIds: (ids) =>
      unwrapRouteResponsePromise(
        resources.getCommandCardsByIds({ ids: [...ids] }),
      ),
    // A new blank card; resolves to its id.
    createDraft: () =>
      unwrapCreatedRouteResponsePromise(resources.createEmptyCommandCard()),
    // Publishing saves the card as a new version.
    publishVersion: (card) =>
      unwrapCreatedRouteResponsePromise(
        resources.createCommandCardVersion(card),
      ),
    // Rechecks which cards pass certification.
    certifyLatest: () =>
      unwrapRouteResponsePromise(resources.updateCommandCardCertifications()),
    // Clears blank cards; resolves on 204.
    deleteEmpty: () =>
      unwrapDeleteRouteResponsePromise(resources.deleteEmptyCommandCards()),
    // The card's image as SVG text.
    preview: (card) =>
      unwrapRouteResponsePromise(resources.previewCommandCard(card)),
  };
}
