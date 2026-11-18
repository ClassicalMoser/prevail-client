# Queries

What the pages ask the server for, as TanStack Solid Query hooks. Armies, command cards, unit cards, and the two ways to start a game.

State owned: none of its own. The query client holds the cache; a mutation invalidates the keys it changed in `onSettled`. Ports reached: `Armies`, `CommandCards`, `UnitCards`, and `Games`, through `useArmies`, `useCommandCards`, `useUnitCards`, and `useGames` from `serverPortsContext`. A port call that fails throws, and the query or mutation carries the error for the page to render.

## Where to look

Keys

- `armyKeys`, `commandCardKeys`, `unitCardKeys`, `gameKeys` — hierarchical keys, with `lists` for invalidating every list at once; the two card key sets are one `cardKeys` factory under each kind's root

Armies

- `useOwnedArmiesQuery`, `useOwnedArmyByIdQuery`
- `useCreateOwnedArmyMutation`, `useUpdateOwnedArmyMutation`, `useArchiveOwnedArmyMutation`

Cards (`cards/`: one set, each hook taking the kind, `unitCardQueries` or `commandCardQueries`)

- `useCurrentCardsQuery`, `useAllCardsQuery`, `useCardsByIdsQuery`
- `useStoredCardQuery` — the stored body, recovered for editing by the kind's `recover`
- `useCreateCardVersionMutation`, `usePreviewCardMutation`, `useCreateEmptyCardMutation`, `useCertifyLatestCardVersionsMutation`, `useDeleteEmptyCardsMutation`

Games

- `useCreateVsBotGameMutation`, `useCreateBotVsBotGameMutation` — each answers the new game id

## What stays out

- Transport. Hooks call a port, never `fetch`.
- Mapping a wire envelope. The adapter already returned a plain value.
- Deciding what to show. Pages and editors read `data`, `isError`, and `error`.

## As it is now

- The army `*QueryOptions` functions (`ownedArmiesQueryOptions`, `ownedArmyByIdQueryOptions`) are not called outside this folder; the hooks repeat the same keys and functions inline. The card ones are gone.
- `gameKeys` is exported and used by no hook.
