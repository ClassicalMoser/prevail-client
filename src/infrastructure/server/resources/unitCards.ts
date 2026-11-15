import {
  updateUnitCardCertificationsContract,
  createEmptyUnitCardContract,
  createUnitCardVersionContract,
  deleteEmptyUnitCardsContract,
  getAllUnitCardsContract,
  getCurrentUnitCardsContract,
  getUnitCardByIdContract,
  getUnitCardsByIdsContract,
  previewUnitCardContract,
} from '@classicalmoser/prevail-contracts';
import type {
  CardListItem,
  CertificationResults,
  GetByIdParams,
  QueryByIdsBody,
} from '@classicalmoser/prevail-contracts';
import type { UnitType } from '@classicalmoser/prevail-rules/domain';
import type { Callers } from '../callers';
import type {
  CreatedPostResponse,
  ErrorResponse,
  GetResponse,
  MediaPostResponse,
  PostResponse,
} from '../http';

/**
 * One function per prevail-contracts unit-card route.
 * Wires contract constants to the matching caller; still returns HTTP envelopes.
 */
interface UnitCardResources {
  /** Every card, as list items. */
  getAllUnitCards: () => Promise<GetResponse<CardListItem[]>>;
  /** One card by id, parsed. */
  getUnitCardById: (params: GetByIdParams) => Promise<GetResponse<UnitType>>;
  /** One card by id, unparsed, for recovery. */
  getStoredUnitCardById: (
    params: GetByIdParams,
  ) => Promise<GetResponse<unknown>>;
  /** Cards for a list of ids. */
  getUnitCardsByIds: (
    body: QueryByIdsBody,
  ) => Promise<PostResponse<UnitType[]>>;
  /** The latest version of each card. */
  getCurrentUnitCards: () => Promise<GetResponse<UnitType[]>>;
  /** A new blank card; resolves to its id. */
  createEmptyUnitCard: () => Promise<CreatedPostResponse<string>>;
  /** Save the card as a new version. */
  createUnitCardVersion: (
    card: UnitType,
  ) => Promise<CreatedPostResponse<UnitType>>;
  /** Recheck the cards' certifications. */
  updateUnitCardCertifications: () => Promise<
    PostResponse<CertificationResults>
  >;
  /** Delete blank cards. */
  deleteEmptyUnitCards: () => Promise<ErrorResponse | undefined>;
  /** The card rendered as an image. */
  previewUnitCard: (card: UnitType) => Promise<MediaPostResponse<string>>;
}

// TODO(composition): the same ten calls as `commandCards`, names changed (see the mark there). Callers: `createServerPorts`.
function createUnitCardResources({
  callDelete,
  callGet,
  callUncheckedGet,
  callMediaPost,
  callPost,
}: Pick<
  Callers,
  'callDelete' | 'callGet' | 'callUncheckedGet' | 'callMediaPost' | 'callPost'
>): UnitCardResources {
  // Each method names its contract route and returns the HTTP envelope.
  return {
    // `getAllUnitCardsContract`: the list of every unit card, as list items.
    getAllUnitCards() {
      return callGet(getAllUnitCardsContract, { params: {}, query: {} });
    },

    // `getUnitCardByIdContract`: one unit card, parsed with the contract's
    // schema.
    getUnitCardById(params) {
      return callGet(getUnitCardByIdContract, { params, query: {} });
    },

    // The same route, unparsed: a stored card may predate the schema, and
    // `recoverUnitCardDraft` repairs it before the author edits it.
    getStoredUnitCardById(params) {
      return callUncheckedGet(getUnitCardByIdContract, {
        params,
        query: {},
      });
    },

    // `getUnitCardsByIdsContract`: several cards for one list of ids.
    getUnitCardsByIds(body) {
      return callPost(getUnitCardsByIdsContract, {
        params: {},
        query: {},
        body,
      });
    },

    // `getCurrentUnitCardsContract`: the latest version of each card.
    getCurrentUnitCards() {
      return callGet(getCurrentUnitCardsContract, { params: {}, query: {} });
    },

    // `createEmptyUnitCardContract`: a new blank card; the answer is its id
    // (201).
    createEmptyUnitCard() {
      return callPost(createEmptyUnitCardContract, {
        params: {},
        query: {},
        body: {},
      });
    },

    // `createUnitCardVersionContract`: save the card as a new version (201).
    createUnitCardVersion(card) {
      return callPost(createUnitCardVersionContract, {
        params: {},
        query: {},
        body: card,
      });
    },

    // `updateUnitCardCertificationsContract`: recheck which cards pass; the
    // answer is the results.
    updateUnitCardCertifications() {
      return callPost(updateUnitCardCertificationsContract, {
        params: {},
        query: {},
        body: {},
      });
    },

    // `deleteEmptyUnitCardsContract`: clear blank cards; `undefined` is success
    // (204).
    deleteEmptyUnitCards() {
      return callDelete(deleteEmptyUnitCardsContract, {
        params: {},
        query: {},
      });
    },

    // `previewUnitCardContract`: render the card's image so the author sees it
    // before publishing; the answer is SVG text.
    previewUnitCard(card) {
      return callMediaPost(previewUnitCardContract, {
        params: {},
        query: {},
        body: card,
      });
    },
  };
}

export { type UnitCardResources, createUnitCardResources };
