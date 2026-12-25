import {
  armiesForMode,
  gameModeLabel,
  hostedGameModeChoices,
  playerSideChoices,
  useCreateBotVsBotGameMutation,
  useCreateVsBotGameMutation,
  useOwnedArmiesQuery,
} from '@application';
import type {
  CreateBotVsBotGameBody,
  CreateVsBotGameBody,
} from '@classicalmoser/prevail-contracts';
import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';
import {
  Button,
  FolioTabs,
  Select,
  Page,
  TableTop,
  TitlePlate,
} from '@interface/components';
import type { FolioTab } from '@interface/components';
import { useNavigate } from '@tanstack/solid-router';
import { createMemo, createSignal, Show } from 'solid-js';
import type { JSX } from 'solid-js';
import { PlayLobbyArmyField } from './PlayLobbyArmyField';
import { PlayLobbyRooms } from './PlayLobbyRooms';

/** A failed request's own message, or the fallback when it threw something else. */
// Shown in place of a failed request, so the player reads the server's words
// (a `RouteResponseError` message) and not a generic failure.
const errorText = (error: unknown, fallback: string): string =>
  error instanceof Error ? error.message : fallback;

/** The three kinds of game the lobby names. */
type LobbyTab = 'player-vs-player' | 'player-vs-bot' | 'bot-vs-bot';

/** The kinds of game, as fore-edge tabs: each its own folio and form. */
const lobbyTabs: readonly FolioTab<LobbyTab>[] = [
  { value: 'player-vs-player', label: 'Player vs player', dye: 'madder' },
  { value: 'player-vs-bot', label: 'Player vs bot', dye: 'woad' },
  { value: 'bot-vs-bot', label: 'Bot vs bot', dye: 'sable' },
];

/**
 * Lobby for starting a server game, one tab per kind of game. Player vs
 * player goes through a room, which has its own form (`PlayLobbyRooms`): one
 * player opens it and waits, another joins it.
 * Standard is the opening mode. Mini is the smaller board, still offered.
 * Three gates, in order: the army query is loading, it failed, or the account
 * owns nothing yet. Past those, the army selects offer only the armies that
 * meet the chosen mode (armiesForMode); if none does, the form says so, and
 * changing the mode lets go of a chosen army that no longer meets it. The
 * create call is still what the server judges.
 * Versus a bot, the browser goes to the human's seat. Bot versus bot goes to the
 * watch table. That game has no human seat.
 */
// The player chooses a kind of game, a mode, their side and armies, and starts
// it; the browser then goes to their seat or to the watch. Mounted by the route
// `/play`. It owns the form's signals; the two create mutations and the army
// query are application's.
// TODO(composition): `hostedGameModeChoices` in application repeats the words of `gameModeLabel`, and the mode select and the "None of your armies meets the ... composition" message take their wording from two places.
// TODO(wrong): both `onError: console.error` handlers log and nothing else; the mutation's error is already shown beneath the form, so the log is a second copy that DESIGN calls not a handling.
export function PlayLobbyPage(): JSX.Element {
  // The armies are read once for all three tabs; the query is the single copy.
  const armiesQuery = useOwnedArmiesQuery();
  const createVsBot = useCreateVsBotGameMutation();
  const createBotVsBot = useCreateBotVsBotGameMutation();
  const navigate = useNavigate();
  // Local view state: which folio is open. Versus a bot is the default, since
  // it is the only one with a human seat.
  const [tab, setTab] = createSignal<LobbyTab>('player-vs-bot');

  // Standard is the game this page starts unless the select moves to mini.
  const [gameMode, setGameMode] =
    createSignal<CreateVsBotGameBody['gameMode']>('standard');
  // White is the opening side. The select may only move this to black.
  // Bot versus bot does not send a side.
  const [humanSide, setHumanSide] = createSignal<PlayerSide>('white');
  // An empty id is "none chosen yet"; the selects show their placeholder.
  const [whiteArmyId, setWhiteArmyId] = createSignal('');
  const [blackArmyId, setBlackArmyId] = createSignal('');

  const armies = createMemo(() => armiesQuery.data ?? []);
  // Only the armies a game in this mode can be started with are offered.
  const modeArmies = createMemo(() => armiesForMode(armies(), gameMode()));

  // A chosen army that does not meet the new mode is let go, rather than
  // kept hidden behind a list that no longer offers it.
  const chooseMode = (mode: CreateVsBotGameBody['gameMode']): void => {
    setGameMode(mode);
    const offered = new Set(modeArmies().map((army) => army.id));
    if (!offered.has(whiteArmyId())) {
      setWhiteArmyId('');
    }
    if (!offered.has(blackArmyId())) {
      setBlackArmyId('');
    }
  };

  // Start is offered only with both armies chosen and no create in flight, so a
  // double click cannot start two games.
  const canSubmit = createMemo(
    () =>
      whiteArmyId() !== '' &&
      blackArmyId() !== '' &&
      !createVsBot.isPending &&
      !createBotVsBot.isPending,
  );

  // Starts a game against a bot and takes the player to their seat.
  const handleCreateVsBot = (): void => {
    const body: CreateVsBotGameBody = {
      humanSide: humanSide(),
      gameMode: gameMode(),
      whiteArmyId: whiteArmyId(),
      blackArmyId: blackArmyId(),
    };
    createVsBot.mutate(body, {
      // The server answers with the new game's id; the player is seated on the
      // side they chose.
      onSuccess: (createdGameId) => {
        const params = { gameId: createdGameId, side: humanSide() };
        navigate({
          to: '/play/$gameId/$side',
          params,
        });
      },
      onError: (error) => {
        console.error(error);
      },
    });
  };

  // Starts a bot-vs-bot game and takes the player to the watch table.
  const handleCreateBotVsBot = (): void => {
    const body: CreateBotVsBotGameBody = {
      gameMode: gameMode(),
      whiteArmyId: whiteArmyId(),
      blackArmyId: blackArmyId(),
    };
    createBotVsBot.mutate(body, {
      // A watch has no seat, so the route needs only the game id.
      onSuccess: (createdGameId) => {
        const params = { gameId: createdGameId };
        navigate({
          to: '/play/bot-vs-bot/$gameId',
          params,
        });
      },
      onError: (error) => {
        console.error(error);
      },
    });
  };

  /** What every new game asks: the mode, then the armies. The side is asked before them, only vs a bot. */
  const gameFields = (withSide: boolean): JSX.Element => (
    <>
      {/* The mode comes first: it decides which armies are offered. */}
      <Select
        label="Mode"
        choices={hostedGameModeChoices}
        value={gameMode()}
        onChange={chooseMode}
      />
      {/* The side is asked only against a bot; a watch has none. */}
      <Show when={withSide}>
        <Select
          label="Your side"
          choices={playerSideChoices}
          value={humanSide()}
          onChange={setHumanSide}
        />
      </Show>
      {/* With no army for the mode, the form says so, not empty selects. */}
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
          label="White army"
          armies={modeArmies}
          armyId={whiteArmyId}
          onArmyId={setWhiteArmyId}
        />
        <PlayLobbyArmyField
          label="Black army"
          armies={modeArmies}
          armyId={blackArmyId}
          onArmyId={setBlackArmyId}
        />
      </Show>
    </>
  );

  /**
   * A tab's form, once the account's armies are loaded and it owns one:
   * otherwise why not, in place of the form.
   */
  const withArmies = (form: () => JSX.Element): JSX.Element => (
    // The gates run in order: loading, failed, then owning nothing, so each
    // says why there is no form instead of leaving a blank panel.
    <Show
      when={!armiesQuery.isLoading}
      fallback={<p class="text-muted-foreground text-sm">Loading armies…</p>}
    >
      <Show
        when={!armiesQuery.isError}
        fallback={
          <p class="text-destructive text-sm">
            {errorText(armiesQuery.error, 'Failed to load armies.')}
          </p>
        }
      >
        <Show
          when={armies().length > 0}
          fallback={
            <p class="text-muted-foreground text-sm">
              You need at least one owned army. Create armies under Armies
              first.
            </p>
          }
        >
          {form()}
        </Show>
      </Show>
    </Show>
  );

  return (
    <Page width="narrow">
      {/* The play table: oak, its title plate the lobby's h1, and on it a folio per kind of game, each holding its form on a record. */}
      <TableTop head={<TitlePlate>Play</TitlePlate>}>
        <FolioTabs
          label="Kind of game"
          tabs={lobbyTabs}
          value={tab()}
          onChange={setTab}
        >
          <div class="record flex flex-col gap-4 rounded-sm p-4">
            <Show when={tab() === 'player-vs-player'}>
              {withArmies(() => (
                <PlayLobbyRooms
                  armies={armies}
                  active={() => tab() === 'player-vs-player'}
                />
              ))}
            </Show>
            <Show when={tab() === 'player-vs-bot'}>
              {withArmies(() => (
                <>
                  {gameFields(true)}
                  <Show when={createVsBot.isError}>
                    <p class="text-destructive text-sm">
                      {errorText(createVsBot.error, 'Failed to create game.')}
                    </p>
                  </Show>
                  {/* Start is the main action; disabled until ready. */}
                  <div class="flex justify-end">
                    <Button
                      type="button"
                      variant="silver"
                      disabled={!canSubmit()}
                      onClick={handleCreateVsBot}
                    >
                      {createVsBot.isPending ? 'Creating…' : 'Start game'}
                    </Button>
                  </div>
                </>
              ))}
            </Show>
            <Show when={tab() === 'bot-vs-bot'}>
              {withArmies(() => (
                <>
                  {gameFields(false)}
                  <Show when={createBotVsBot.isError}>
                    <p class="text-destructive text-sm">
                      {errorText(
                        createBotVsBot.error,
                        'Failed to create bot-vs-bot game.',
                      )}
                    </p>
                  </Show>
                  <div class="flex justify-end">
                    <Button
                      type="button"
                      variant="silver"
                      disabled={!canSubmit()}
                      onClick={handleCreateBotVsBot}
                    >
                      {createBotVsBot.isPending ? 'Creating…' : 'Start game'}
                    </Button>
                  </div>
                </>
              ))}
            </Show>
          </div>
        </FolioTabs>
      </TableTop>
    </Page>
  );
}
