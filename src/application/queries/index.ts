import { armyKeys, commandCardKeys, gameKeys, unitCardKeys } from './keys';
import {
  ownedArmiesQueryOptions,
  ownedArmyByIdQueryOptions,
  useArchiveOwnedArmyMutation,
  useCreateOwnedArmyMutation,
  useOwnedArmiesQuery,
  useOwnedArmyByIdQuery,
  useUpdateOwnedArmyMutation,
} from './armies';
import {
  useCreateBotVsBotGameMutation,
  useCreateVsBotGameMutation,
} from './games';
import {
  commandCardQueries,
  unitCardQueries,
  useAllCardsQuery,
  useCardsByIdsQuery,
  useCertifyLatestCardVersionsMutation,
  useCreateCardVersionMutation,
  useCreateEmptyCardMutation,
  useCurrentCardsQuery,
  useDeleteEmptyCardsMutation,
  usePreviewCardMutation,
  useStoredCardQuery,
} from './cards';
import type { CardQueryKind } from './cards';

export {
  armyKeys,
  commandCardKeys,
  gameKeys,
  unitCardKeys,
  type CardQueryKind,
  commandCardQueries,
  unitCardQueries,
  useAllCardsQuery,
  useCardsByIdsQuery,
  useCertifyLatestCardVersionsMutation,
  useCreateCardVersionMutation,
  useCreateEmptyCardMutation,
  useCurrentCardsQuery,
  useDeleteEmptyCardsMutation,
  usePreviewCardMutation,
  useStoredCardQuery,
  ownedArmiesQueryOptions,
  ownedArmyByIdQueryOptions,
  useArchiveOwnedArmyMutation,
  useCreateOwnedArmyMutation,
  useOwnedArmiesQuery,
  useOwnedArmyByIdQuery,
  useUpdateOwnedArmyMutation,
  useCreateBotVsBotGameMutation,
  useCreateVsBotGameMutation,
};
