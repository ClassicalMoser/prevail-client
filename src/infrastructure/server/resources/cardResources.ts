import {
  createCommandCardVersionContract,
  createEmptyCommandCardContract,
  createEmptyUnitCardContract,
  createUnitCardVersionContract,
  deleteEmptyCommandCardsContract,
  deleteEmptyUnitCardsContract,
  getAllCommandCardsContract,
  getAllUnitCardsContract,
  getCommandCardByIdContract,
  getCommandCardsByIdsContract,
  getCurrentCommandCardsContract,
  getCurrentUnitCardsContract,
  getUnitCardByIdContract,
  getUnitCardsByIdsContract,
  previewCommandCardContract,
  previewUnitCardContract,
  updateCommandCardCertificationsContract,
  updateUnitCardCertificationsContract,
} from '@classicalmoser/prevail-contracts';
import type {
  CardListItem,
  CertificationResults,
  CreatedPostRoute,
  DeleteRoute,
  EmptyObject,
  GetByIdParams,
  GetRoute,
  MediaPostRoute,
  PostRoute,
  QueryByIdsBody,
} from '@classicalmoser/prevail-contracts';
import type {
  CommandCard,
  UnitType,
} from '@classicalmoser/prevail-rules/domain';
import type { Callers } from '../callers';
import type {
  CreatedPostResponse,
  ErrorResponse,
  GetResponse,
  MediaPostResponse,
  PostResponse,
} from '../http';

/**
 * The ten prevail-contracts routes of one kind of card, typed by the card, so
 * one set of calls serves unit and command cards alike.
 */
interface CardRoutes<TCard> {
  /** Every card, as list items. */
  getAll: GetRoute<EmptyObject, EmptyObject, CardListItem[]>;
  /** One card by id. */
  getById: GetRoute<GetByIdParams, EmptyObject, TCard>;
  /** Cards for a list of ids. */
  getByIds: PostRoute<EmptyObject, EmptyObject, QueryByIdsBody, TCard[]>;
  /** The latest version of each card. */
  getCurrent: GetRoute<EmptyObject, EmptyObject, TCard[]>;
  /** A new blank card; its id is the answer. */
  createEmpty: CreatedPostRoute<EmptyObject, EmptyObject, EmptyObject, string>;
  /** Save the card as a new version. */
  createVersion: CreatedPostRoute<EmptyObject, EmptyObject, TCard, TCard>;
  /** Recheck the cards' certifications. */
  updateCertifications: PostRoute<
    EmptyObject,
    EmptyObject,
    EmptyObject,
    CertificationResults
  >;
  /** Delete blank cards. */
  deleteEmpty: DeleteRoute<EmptyObject, EmptyObject>;
  /** The card rendered as an image. */
  preview: MediaPostRoute<EmptyObject, EmptyObject, TCard, 'image/svg+xml'>;
}

/** The unit-card routes. */
const unitCardRoutes: CardRoutes<UnitType> = {
  getAll: getAllUnitCardsContract,
  getById: getUnitCardByIdContract,
  getByIds: getUnitCardsByIdsContract,
  getCurrent: getCurrentUnitCardsContract,
  createEmpty: createEmptyUnitCardContract,
  createVersion: createUnitCardVersionContract,
  updateCertifications: updateUnitCardCertificationsContract,
  deleteEmpty: deleteEmptyUnitCardsContract,
  preview: previewUnitCardContract,
};

/** The command-card routes. */
const commandCardRoutes: CardRoutes<CommandCard> = {
  getAll: getAllCommandCardsContract,
  getById: getCommandCardByIdContract,
  getByIds: getCommandCardsByIdsContract,
  getCurrent: getCurrentCommandCardsContract,
  createEmpty: createEmptyCommandCardContract,
  createVersion: createCommandCardVersionContract,
  updateCertifications: updateCommandCardCertificationsContract,
  deleteEmpty: deleteEmptyCommandCardsContract,
  preview: previewCommandCardContract,
};

/**
 * One function per prevail-contracts route of one kind of card, unit or command.
 * Wires contract constants to the matching caller; still returns HTTP envelopes.
 */
interface CardResources<TCard> {
  /** Every card, as list items. */
  getAll: () => Promise<GetResponse<CardListItem[]>>;
  /** One card by id, parsed. */
  getById: (params: GetByIdParams) => Promise<GetResponse<TCard>>;
  /** One card by id, unparsed, for recovery. */
  getStoredById: (params: GetByIdParams) => Promise<GetResponse<unknown>>;
  /** Cards for a list of ids. */
  getByIds: (body: QueryByIdsBody) => Promise<PostResponse<TCard[]>>;
  /** The latest version of each card. */
  getCurrent: () => Promise<GetResponse<TCard[]>>;
  /** A new blank card; resolves to its id. */
  createEmpty: () => Promise<CreatedPostResponse<string>>;
  /** Save the card as a new version. */
  createVersion: (card: TCard) => Promise<CreatedPostResponse<TCard>>;
  /** Recheck the cards' certifications. */
  updateCertifications: () => Promise<PostResponse<CertificationResults>>;
  /** Delete blank cards. */
  deleteEmpty: () => Promise<ErrorResponse | undefined>;
  /** The card rendered as an image. */
  preview: (card: TCard) => Promise<MediaPostResponse<string>>;
}

// Callers: `createServerPorts`, once with `unitCardRoutes` and once with
// `commandCardRoutes`.
function createCardResources<TCard>(
  routes: CardRoutes<TCard>,
  {
    callDelete,
    callGet,
    callUncheckedGet,
    callMediaPost,
    callPost,
  }: Pick<
    Callers,
    'callDelete' | 'callGet' | 'callUncheckedGet' | 'callMediaPost' | 'callPost'
  >,
): CardResources<TCard> {
  // Each method names its contract route and returns the HTTP envelope.
  return {
    // `getAll` route: the list of every card of the kind, as list items.
    getAll() {
      return callGet(routes.getAll, { params: {}, query: {} });
    },

    // `getById` route: one card, parsed with the contract's
    // schema.
    getById(params) {
      return callGet(routes.getById, { params, query: {} });
    },

    // The same route, unparsed: a stored card may predate the schema, and
    // `recover*CardDraft` repairs it before the author edits it.
    getStoredById(params) {
      return callUncheckedGet(routes.getById, {
        params,
        query: {},
      });
    },

    // `getByIds` route: several cards for one list of ids.
    getByIds(body) {
      return callPost(routes.getByIds, {
        params: {},
        query: {},
        body,
      });
    },

    // `getCurrent` route: the latest version of each card.
    getCurrent() {
      return callGet(routes.getCurrent, { params: {}, query: {} });
    },

    // `createEmpty` route: a new blank card; the answer is its id
    // (201).
    createEmpty() {
      return callPost(routes.createEmpty, {
        params: {},
        query: {},
        body: {},
      });
    },

    // `createVersion` route: save the card as a new version (201).
    createVersion(card) {
      return callPost(routes.createVersion, {
        params: {},
        query: {},
        body: card,
      });
    },

    // `updateCertifications` route: recheck which cards pass; the
    // answer is the results.
    updateCertifications() {
      return callPost(routes.updateCertifications, {
        params: {},
        query: {},
        body: {},
      });
    },

    // `deleteEmpty` route: clear blank cards; `undefined` is success
    // (204).
    deleteEmpty() {
      return callDelete(routes.deleteEmpty, {
        params: {},
        query: {},
      });
    },

    // `preview` route: render the card's image so the author sees it
    // before publishing; the answer is SVG text.
    preview(card) {
      return callMediaPost(routes.preview, {
        params: {},
        query: {},
        body: card,
      });
    },
  };
}

export {
  type CardResources,
  type CardRoutes,
  commandCardRoutes,
  createCardResources,
  unitCardRoutes,
};
