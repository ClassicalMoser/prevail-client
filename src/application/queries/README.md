# Queries

What the pages ask the server for, as TanStack Solid Query hooks. Armies, command cards, unit cards, and the two ways to start a game.

State owned: none of its own. The query client holds the cache; a mutation invalidates the keys it changed in `onSettled`. Ports reached: `Armies`, `CommandCards`, `UnitCards`, and `Games`, through `useArmies`, `useCommandCards`, `useUnitCards`, and `useGames` from `serverPortsContext`. A port call that fails throws, and the query or mutation carries the error for the page to render.

## Where to look

Keys

- `armyKeys`, `commandCardKeys`, `unitCardKeys`, `gameKeys` — hierarchical keys, with `lists` for invalidating every list at once

Armies

- `useOwnedArmiesQuery`, `useOwnedArmyByIdQuery`
- `useCreateOwnedArmyMutation`, `useUpdateOwnedArmyMutation`, `useArchiveOwnedArmyMutation`

Cards (the same set for `commandCards/` and `unitCards/`)

- `useCurrentCommandCardsQuery`, `useAllCommandCardsQuery`, `useCommandCardsByIdsQuery`
- `useStoredCommandCardQuery` — the stored body, recovered for editing
- `useCreateCommandCardVersionMutation`, `usePreviewCommandCardMutation`, `useCreateEmptyCommandCardMutation`, `useCertifyLatestCommandCardVersionsMutation`, `useDeleteEmptyCommandCardsMutation`

Games

- `useCreateVsBotGameMutation`, `useCreateBotVsBotGameMutation` — each answers the new game id

## What stays out

- Transport. Hooks call a port, never `fetch`.
- Mapping a wire envelope. The adapter already returned a plain value.
- Deciding what to show. Pages and editors read `data`, `isError`, and `error`.

## As it is now

- The `*QueryOptions` functions (`ownedArmiesQueryOptions`, `currentCommandCardsQueryOptions`, and the rest) are not called outside this folder. The hooks repeat the same keys and functions inline.
- `useCommandCardByIdQuery` and `useStoredCommandCardQuery` file under the same `detail(id)` key with different data. The same holds for unit cards. Nothing outside this folder calls the `ById` hooks yet.
- `gameKeys` is exported and used by no hook.
