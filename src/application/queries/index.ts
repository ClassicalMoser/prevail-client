import { armyKeys, commandCardKeys, roomKeys, unitCardKeys } from './keys';
import {
  useArchiveOwnedArmyMutation,
  useCreateOwnedArmyMutation,
  useOwnedArmiesQuery,
  useOwnedArmyByIdQuery,
  useUpdateOwnedArmyMutation,
} from './armies';
import {
  useCreateBotVsBotGameMutation,
  useCreateRoomMutation,
  useCreateVsBotGameMutation,
  useJoinRoomMutation,
  useOpenRoomsQuery,
} from './games';
import type { JoinRoomArgs } from './games';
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
  type JoinRoomArgs,
  roomKeys,
  useCreateRoomMutation,
  useJoinRoomMutation,
  useOpenRoomsQuery,
};
