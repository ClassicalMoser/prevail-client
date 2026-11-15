import {
  archiveOwnedArmyContract,
  createOwnedArmyContract,
  getOwnedArmiesContract,
  getOwnedArmyByIdContract,
  updateOwnedArmyContract,
} from '@classicalmoser/prevail-contracts';
import type {
  ArmyWriteBody,
  EmptyObject,
  GetByIdParams,
} from '@classicalmoser/prevail-contracts';
import type { Army } from '@classicalmoser/prevail-rules/domain';
import type { Callers } from '../callers';
import type {
  CreatedPostResponse,
  ErrorResponse,
  GetResponse,
  PutResponse,
} from '../http';

/**
 * One function per prevail-contracts owned-army route.
 * Wires contract constants to the matching caller; still returns HTTP envelopes.
 */
interface ArmyResources {
  /** The player's armies. */
  getOwnedArmies: () => Promise<GetResponse<Army[]>>;
  /** One of the player's armies, by id. */
  getOwnedArmyById: (params: GetByIdParams) => Promise<GetResponse<Army>>;
  /** Start a new empty army; resolves to its id. */
  createOwnedArmy: () => Promise<CreatedPostResponse<string>>;
  /** Save an army's new contents. */
  updateOwnedArmy: (
    params: GetByIdParams,
    body: ArmyWriteBody,
  ) => Promise<PutResponse<EmptyObject>>;
  /** Archive an army; `undefined` is success. */
  archiveOwnedArmy: (
    params: GetByIdParams,
  ) => Promise<ErrorResponse | undefined>;
}

// TODO(composition): each method is one call: a contract constant, empty or given params, and the caller. Compared with `commandCards` and `unitCards` below, this set has no card-specific step; it is the pass-through hop the assessment names. Callers: `createServerPorts`, which hands the set to `createArmiesAdapter`.
function createArmyResources({
  callDelete,
  callGet,
  callPost,
  callPut,
}: Pick<
  Callers,
  'callDelete' | 'callGet' | 'callPost' | 'callPut'
>): ArmyResources {
  // Each method names its contract route and returns the HTTP envelope; the
  // adapter above unwraps it into a value or a `RouteResponseError`.
  return {
    // `getOwnedArmiesContract`: the player's armies.
    getOwnedArmies() {
      return callGet(getOwnedArmiesContract, { params: {}, query: {} });
    },

    // `getOwnedArmyByIdContract`: one of the player's armies.
    getOwnedArmyById(params) {
      return callGet(getOwnedArmyByIdContract, { params, query: {} });
    },

    // `createOwnedArmyContract`: a new empty army; the answer is its id
    // (201).
    createOwnedArmy() {
      return callPost(createOwnedArmyContract, {
        params: {},
        query: {},
        body: {},
      });
    },

    // `updateOwnedArmyContract`: replace the army's contents with the body.
    updateOwnedArmy(params, body) {
      return callPut(updateOwnedArmyContract, {
        params,
        query: {},
        body,
      });
    },

    // `archiveOwnedArmyContract`: remove the army from the player's list.
    archiveOwnedArmy(params) {
      return callDelete(archiveOwnedArmyContract, {
        params,
        query: {},
      });
    },
  };
}

export { type ArmyResources, createArmyResources };
