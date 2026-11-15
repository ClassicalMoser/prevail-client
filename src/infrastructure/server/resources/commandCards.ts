import {
  updateCommandCardCertificationsContract,
  createCommandCardVersionContract,
  createEmptyCommandCardContract,
  deleteEmptyCommandCardsContract,
  getAllCommandCardsContract,
  getCommandCardByIdContract,
  getCommandCardsByIdsContract,
  getCurrentCommandCardsContract,
  previewCommandCardContract,
} from '@classicalmoser/prevail-contracts';
import type {
  CardListItem,
  CertificationResults,
  GetByIdParams,
  QueryByIdsBody,
} from '@classicalmoser/prevail-contracts';
import type { CommandCard } from '@classicalmoser/prevail-rules/domain';
import type { Callers } from '../callers';
import type {
  CreatedPostResponse,
  ErrorResponse,
  GetResponse,
  MediaPostResponse,
  PostResponse,
} from '../http';

/**
 * One function per prevail-contracts command-card route.
 * Wires contract constants to the matching caller; still returns HTTP envelopes.
 */
interface CommandCardResources {
  /** Every card, as list items. */
  getAllCommandCards: () => Promise<GetResponse<CardListItem[]>>;
  /** One card by id, parsed. */
  getCommandCardById: (
    params: GetByIdParams,
  ) => Promise<GetResponse<CommandCard>>;
  /** One card by id, unparsed, for recovery. */
  getStoredCommandCardById: (
    params: GetByIdParams,
  ) => Promise<GetResponse<unknown>>;
  /** Cards for a list of ids. */
  getCommandCardsByIds: (
    body: QueryByIdsBody,
  ) => Promise<PostResponse<CommandCard[]>>;
  /** The latest version of each card. */
  getCurrentCommandCards: () => Promise<GetResponse<CommandCard[]>>;
  /** A new blank card; resolves to its id. */
  createEmptyCommandCard: () => Promise<CreatedPostResponse<string>>;
  /** Save the card as a new version. */
  createCommandCardVersion: (
    card: CommandCard,
  ) => Promise<CreatedPostResponse<CommandCard>>;
  /** Recheck the cards' certifications. */
  updateCommandCardCertifications: () => Promise<
    PostResponse<CertificationResults>
  >;
  /** Delete blank cards. */
  deleteEmptyCommandCards: () => Promise<ErrorResponse | undefined>;
  /** The card rendered as an image. */
  previewCommandCard: (card: CommandCard) => Promise<MediaPostResponse<string>>;
}

// TODO(composition): this set and `unitCards` are the same ten calls, names changed (`CommandCard` for `UnitType`). Compared: both files, method for method; the contract constants, callers and body shapes line up one to one. One set parameterised by the contracts would settle it. Callers: `createServerPorts`.
function createCommandCardResources({
  callDelete,
  callGet,
  callUncheckedGet,
  callMediaPost,
  callPost,
}: Pick<
  Callers,
  'callDelete' | 'callGet' | 'callUncheckedGet' | 'callMediaPost' | 'callPost'
>): CommandCardResources {
  // Each method names its contract route and returns the HTTP envelope.
  return {
    // `getAllCommandCardsContract`: the list of every command card, as list
    // items.
    getAllCommandCards() {
      return callGet(getAllCommandCardsContract, { params: {}, query: {} });
    },

    // `getCommandCardByIdContract`: one command card, parsed with the
    // contract's schema.
    getCommandCardById(params) {
      return callGet(getCommandCardByIdContract, { params, query: {} });
    },

    // The same route, unparsed: a stored card may predate the schema, and
    // `recover*CardDraft` repairs it before the author edits it.
    getStoredCommandCardById(params) {
      return callUncheckedGet(getCommandCardByIdContract, {
        params,
        query: {},
      });
    },

    // `getCommandCardsByIdsContract`: several cards for one list of ids.
    getCommandCardsByIds(body) {
      return callPost(getCommandCardsByIdsContract, {
        params: {},
        query: {},
        body,
      });
    },

    // `getCurrentCommandCardsContract`: the latest version of each card.
    getCurrentCommandCards() {
      return callGet(getCurrentCommandCardsContract, { params: {}, query: {} });
    },

    // `createEmptyCommandCardContract`: a new blank card; the answer is its id
    // (201).
    createEmptyCommandCard() {
      return callPost(createEmptyCommandCardContract, {
        params: {},
        query: {},
        body: {},
      });
    },

    // `createCommandCardVersionContract`: save the card as a new version (201).
    createCommandCardVersion(card) {
      return callPost(createCommandCardVersionContract, {
        params: {},
        query: {},
        body: card,
      });
    },

    // `updateCommandCardCertificationsContract`: recheck which cards pass; the
    // answer is the results.
    updateCommandCardCertifications() {
      return callPost(updateCommandCardCertificationsContract, {
        params: {},
        query: {},
        body: {},
      });
    },

    // `deleteEmptyCommandCardsContract`: clear blank cards; `undefined` is
    // success (204).
    deleteEmptyCommandCards() {
      return callDelete(deleteEmptyCommandCardsContract, {
        params: {},
        query: {},
      });
    },

    // `previewCommandCardContract`: render the card's image so the author sees
    // it before publishing; the answer is SVG text.
    previewCommandCard(card) {
      return callMediaPost(previewCommandCardContract, {
        params: {},
        query: {},
        body: card,
      });
    },
  };
}

export { type CommandCardResources, createCommandCardResources };
