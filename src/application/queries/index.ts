import { armyKeys, commandCardKeys, unitCardKeys } from './keys';
import {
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
  unitCardKeys,
  type CardQueryKind,
  commandCardQueries,
  unitCardQueries,
  useAllCardsQuery,
  useCertifyLatestCardVersionsMutation,
  useCreateCardVersionMutation,
  useCreateEmptyCardMutation,
  useCurrentCardsQuery,
  useDeleteEmptyCardsMutation,
  usePreviewCardMutation,
  useStoredCardQuery,
  useArchiveOwnedArmyMutation,
  useCreateOwnedArmyMutation,
  useOwnedArmiesQuery,
  useOwnedArmyByIdQuery,
  useUpdateOwnedArmyMutation,
  useCreateBotVsBotGameMutation,
  useCreateVsBotGameMutation,
};
