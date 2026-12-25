import {
  armiesForMode,
  gameModeLabel,
  hostedGameModeChoices,
  useCreateRoomMutation,
  useJoinRoomMutation,
  useOpenRoomsQuery,
} from '@application';
import type { CreateRoomBody, Room } from '@classicalmoser/prevail-contracts';
import type { Army } from '@classicalmoser/prevail-rules/domain';
import { Button, Select } from '@interface/components';
import { useNavigate } from '@tanstack/solid-router';
import { createMemo, createSignal, For, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { PlayLobbyArmyField } from './PlayLobbyArmyField';

/** A failed request's own message, or the fallback when it threw something else. */
// Shown in place of a failed request, so the player reads the server's words
// (a `RouteResponseError` message) and not a generic failure.
const errorText = (error: unknown, fallback: string): string =>
  error instanceof Error ? error.message : fallback;

/**
 * The lobby's player-vs-player form: the player chooses a mode and one of
 * their armies, then either opens a room and waits at their seat for an
 * opponent, or joins a room another player has open. Only the rooms of the
 * chosen mode are listed, since the chosen army is one that meets that mode.
 * Neither player chooses a side: the server assigns them, and tells each
 * player theirs when they open or join. A room shows nothing of its creator,
 * their army or their side. The list is asked for again every few seconds while the folio
 * is open; the server is what judges a join, and a room taken or closed in
 * the meantime is answered in its words.
 */
// Mounted by `PlayLobbyPage` in its player-vs-player folio, past the page's
// army gates. It owns this form's signals; the room query and the two room
// mutations are application's.
function PlayLobbyRooms(props: {
  /** The player's armies, of every mode. */
  armies: Accessor<Army[]>;
  /** The folio is open, so the open rooms are worth asking for. */
  active: Accessor<boolean>;
}): JSX.Element {
  const createRoom = useCreateRoomMutation();
  const joinRoom = useJoinRoomMutation();
  // Read through a thunk, so the query follows the folio opening and closing.
  const roomsQuery = useOpenRoomsQuery(() => props.active());
  const navigate = useNavigate();

  // Standard is the game this form starts unless the select moves to mini.
  const [gameMode, setGameMode] =
    createSignal<CreateRoomBody['gameMode']>('standard');
  // An empty id is "none chosen yet"; the select shows its placeholder.
  const [armyId, setArmyId] = createSignal('');

  // Only the armies a game in this mode can be started with are offered.
  const modeArmies = createMemo(() =>
    armiesForMode(props.armies(), gameMode()),
  );
  // Only the rooms the chosen army could join are listed.
  const modeRooms = createMemo((): Room[] =>
    (roomsQuery.data ?? []).filter((room) => room.gameMode === gameMode()),
  );

  // A chosen army that does not meet the new mode is let go, rather than
  // kept hidden behind a list that no longer offers it.
  const chooseMode = (mode: CreateRoomBody['gameMode']): void => {
    setGameMode(mode);
    const offered = new Set(modeArmies().map((army) => army.id));
    if (!offered.has(armyId())) {
      setArmyId('');
    }
  };

  // Either action needs an army and no request in flight, so a double click
  // cannot open two rooms or join twice.
  const canAct = createMemo(
    () => armyId() !== '' && !createRoom.isPending && !joinRoom.isPending,
  );

  // Opens a room and takes the player to their seat, where they wait.
  const handleOpenRoom = (): void => {
    const body: CreateRoomBody = {
      gameMode: gameMode(),
      armyId: armyId(),
    };
    createRoom.mutate(body, {
      // The server says which side the player has. The room's id is the
      // game's id once it starts, so the seat's address is already the
      // game's; `room` marks it as waiting until then.
      onSuccess: (seat) => {
        const params = { gameId: seat.gameId, side: seat.side };
        navigate({
          to: '/play/$gameId/$side',
          params,
          search: { room: true },
        });
      },
    });
  };

  // Joins a room with the chosen army and takes the player to their seat.
  const handleJoinRoom = (room: Room): void => {
    const args = { roomId: room.id, body: { armyId: armyId() } };
    joinRoom.mutate(args, {
      // The server says which game and which side; the game has begun.
      onSuccess: (joined) => {
        const params = { gameId: joined.gameId, side: joined.side };
        navigate({
          to: '/play/$gameId/$side',
          params,
        });
      },
    });
  };

  return (
    <>
      {/* The mode comes first: it decides which armies and rooms are offered. */}
      <Select
        label="Mode"
        choices={hostedGameModeChoices}
        value={gameMode()}
        onChange={chooseMode}
      />
      {/* With no army for the mode, the form says so, not an empty select. */}
      <Show
        when={modeArmies().length > 0}
        fallback={
          <p class="text-muted-foreground text-sm">
            None of your armies meets the {gameModeLabel(gameMode())}{' '}
            composition. Choose another mode, or adjust an army under Armies.
          </p>
        }
      >
        <PlayLobbyArmyField
          label="Your army"
          armies={modeArmies}
          armyId={armyId}
          onArmyId={setArmyId}
        />
      </Show>

      <section class="flex flex-col gap-3" aria-labelledby="open-room-heading">
        <h2 id="open-room-heading" class="heading text-sm">
          Open a room
        </h2>
        <p class="text-muted-foreground text-sm">
          You wait at the table until another player joins. The server assigns
          the sides. Opening a room closes any other you have open.
        </p>
        <Show when={createRoom.isError}>
          <p class="text-destructive text-sm" role="alert">
            {errorText(createRoom.error, 'Failed to open a room.')}
          </p>
        </Show>
        <div class="flex justify-end">
          <Button
            type="button"
            variant="silver"
            disabled={!canAct()}
            onClick={handleOpenRoom}
          >
            {createRoom.isPending ? 'Opening…' : 'Open room'}
          </Button>
        </div>
      </section>

      <section class="flex flex-col gap-3" aria-labelledby="join-room-heading">
        <h2 id="join-room-heading" class="heading text-sm">
          Join a room
        </h2>
        <Show when={joinRoom.isError}>
          <p class="text-destructive text-sm" role="alert">
            {errorText(joinRoom.error, 'Failed to join the room.')}
          </p>
        </Show>
        {/* The gates run in order: loading, failed, then none open. */}
        <Show
          when={!roomsQuery.isLoading}
          fallback={<p class="text-muted-foreground text-sm">Loading rooms…</p>}
        >
          <Show
            when={!roomsQuery.isError}
            fallback={
              <p class="text-destructive text-sm">
                {errorText(roomsQuery.error, 'Failed to load rooms.')}
              </p>
            }
          >
            <Show
              when={modeRooms().length > 0}
              fallback={
                <p class="text-muted-foreground text-sm">
                  No {gameModeLabel(gameMode())} room is open just now. The list
                  refreshes by itself.
                </p>
              }
            >
              <ul class="flex flex-col gap-2">
                <For each={modeRooms()}>
                  {(room) => (
                    <li class="flex items-center justify-between gap-3">
                      <span class="text-sm">
                        {gameModeLabel(room.gameMode)} room
                      </span>
                      <Button
                        type="button"
                        variant="silver"
                        disabled={!canAct()}
                        onClick={() => handleJoinRoom(room)}
                      >
                        Join
                      </Button>
                    </li>
                  )}
                </For>
              </ul>
            </Show>
          </Show>
        </Show>
      </section>
    </>
  );
}

export { PlayLobbyRooms };
