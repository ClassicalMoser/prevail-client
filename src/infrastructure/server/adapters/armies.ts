import type { ArmyWriteBody } from '@classicalmoser/prevail-contracts';
import type { Armies } from '@ports';
import {
  unwrapCreatedRouteResponsePromise,
  unwrapDeleteRouteResponsePromise,
  unwrapRouteResponsePromise,
} from '../http';
import type { ArmyResources } from '../resources';

/**
 * Port adapter: strips HTTP envelopes and surfaces plain domain types.
 * Commands stay command-shaped (id / void); queries return `Army`.
 */
// Implements the `Armies` port over the owned-army routes of
// `prevail-contracts`, which it hides along with `fetch`. A refusal arrives as
// a thrown `RouteResponseError` with the server's message; a body that fails
// the route's schema throws the parse error. Callers: `createServerPorts`, then
// the armies queries and mutations in application.
export function createArmiesAdapter(resources: ArmyResources): Armies {
  return {
    // The player's armies.
    list: () => unwrapRouteResponsePromise(resources.getOwnedArmies()),
    // One army by id.
    getById: (id) =>
      unwrapRouteResponsePromise(resources.getOwnedArmyById({ id })),
    // A new empty army; resolves to its id.
    create: () =>
      unwrapCreatedRouteResponsePromise(resources.createOwnedArmy()),
    // Saving returns nothing the port needs, so the empty body is dropped.
    update: async (id, body: ArmyWriteBody) => {
      await unwrapRouteResponsePromise(resources.updateOwnedArmy({ id }, body));
    },
    // Archiving resolves when the server answers 204.
    archive: (id) =>
      unwrapDeleteRouteResponsePromise(resources.archiveOwnedArmy({ id })),
  };
}
