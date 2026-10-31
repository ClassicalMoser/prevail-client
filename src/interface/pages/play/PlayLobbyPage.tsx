import {
  hostedGameModeFromSelect,
  lobbyArmyWarnings,
  playerSideFromSelect,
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
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@interface/components';
import { useNavigate } from '@tanstack/solid-router';
import { createMemo, createSignal, Show } from 'solid-js';
import type { JSX } from 'solid-js';
import { PlayLobbyArmyField } from './PlayLobbyArmyField';

/**
 * Lobby for starting a server game.
 * Standard is the opening mode. Mini is the smaller board, still offered.
 * Three gates, in order: the army query is loading, it failed, or the account
 * owns nothing yet. Past those, both army selects are always shown.
 * Warnings under a select are advice. Start stays enabled once both ids are set,
 * even when a list looks empty or illegal. The create call is what the server judges.
 * Versus a bot, the browser goes to the human's seat. Bot versus bot goes to the
 * watch table. That game has no human seat.
 */
export function PlayLobbyPage(): JSX.Element {
  const armiesQuery = useOwnedArmiesQuery();
  const createVsBot = useCreateVsBotGameMutation();
  const createBotVsBot = useCreateBotVsBotGameMutation();
  const navigate = useNavigate();

  // Standard is the game this page starts unless the select moves to mini.
  const [gameMode, setGameMode] =
    createSignal<CreateVsBotGameBody['gameMode']>('standard');
  // White is the opening side. The select may only move this to black.
  // Bot versus bot does not send a side.
  const [humanSide, setHumanSide] = createSignal<PlayerSide>('white');
  const [whiteArmyId, setWhiteArmyId] = createSignal('');
  const [blackArmyId, setBlackArmyId] = createSignal('');

  const armies = createMemo(() => armiesQuery.data ?? []);
  const whiteArmy = createMemo(() =>
    armies().find((army) => army.id === whiteArmyId()),
  );
  const blackArmy = createMemo(() =>
    armies().find((army) => army.id === blackArmyId()),
  );
  // Missing ids still produce "Select an army." The button ignores that text.
  const whiteWarnings = createMemo(() =>
    lobbyArmyWarnings(whiteArmy(), gameMode()),
  );
  const blackWarnings = createMemo(() =>
    lobbyArmyWarnings(blackArmy(), gameMode()),
  );

  const canSubmit = createMemo(
    () =>
      whiteArmyId() !== '' &&
      blackArmyId() !== '' &&
      !createVsBot.isPending &&
      !createBotVsBot.isPending,
  );

  const handleCreateVsBot = (): void => {
    const body: CreateVsBotGameBody = {
      humanSide: humanSide(),
      gameMode: gameMode(),
      whiteArmyId: whiteArmyId(),
      blackArmyId: blackArmyId(),
    };
    createVsBot.mutate(body, {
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

  const handleCreateBotVsBot = (): void => {
    const body: CreateBotVsBotGameBody = {
      gameMode: gameMode(),
      whiteArmyId: whiteArmyId(),
      blackArmyId: blackArmyId(),
    };
    createBotVsBot.mutate(body, {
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

  return (
    <main class="container mx-auto flex max-w-2xl flex-col gap-6 p-4 py-8">
      <div>
        <h1 class="font-display text-3xl tracking-wide">Play</h1>
        <p class="text-muted-foreground text-sm">
          Start a standard or mini game. Take one seat against a bot, or leave
          both seats to bots.
        </p>
      </div>

      <Card class="texture-leather-30 bg-leather">
        <CardHeader>
          <CardTitle>New game</CardTitle>
          <CardDescription>
            Standard is the full board. Mini is the smaller one. Warnings are
            advice. The server still validates the armies.
          </CardDescription>
        </CardHeader>
        <CardContent class="flex flex-col gap-4">
          <Show
            when={!armiesQuery.isLoading}
            fallback={
              <p class="text-muted-foreground text-sm">Loading armies…</p>
            }
          >
            <Show
              when={!armiesQuery.isError}
              fallback={
                <p class="text-destructive text-sm">
                  {armiesQuery.error instanceof Error
                    ? armiesQuery.error.message
                    : 'Failed to load armies.'}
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
                <label class="flex flex-col gap-1 text-sm">
                  <span class="font-medium">Mode</span>
                  <select
                    class="border-input bg-paper-deep rounded-md border px-3 py-2"
                    value={gameMode()}
                    onChange={(event) => {
                      const mode = hostedGameModeFromSelect(
                        event.currentTarget.value,
                      );
                      setGameMode(mode);
                    }}
                  >
                    <option value="standard">Standard</option>
                    <option value="mini">Mini</option>
                  </select>
                </label>

                <label class="flex flex-col gap-1 text-sm">
                  <span class="font-medium">Your side</span>
                  <select
                    class="border-input bg-paper-deep rounded-md border px-3 py-2"
                    value={humanSide()}
                    onChange={(event) => {
                      const side = playerSideFromSelect(
                        event.currentTarget.value,
                      );
                      setHumanSide(side);
                    }}
                  >
                    <option value="white">White</option>
                    <option value="black">Black</option>
                  </select>
                  <span class="text-muted-foreground text-xs">
                    Used when you take a seat against a bot.
                  </span>
                </label>

                <PlayLobbyArmyField
                  label="White army"
                  armies={armies}
                  armyId={whiteArmyId}
                  warnings={whiteWarnings}
                  onArmyId={setWhiteArmyId}
                />
                <PlayLobbyArmyField
                  label="Black army"
                  armies={armies}
                  armyId={blackArmyId}
                  warnings={blackWarnings}
                  onArmyId={setBlackArmyId}
                />

                <Show when={createVsBot.isError}>
                  <p class="text-destructive text-sm">
                    {createVsBot.error instanceof Error
                      ? createVsBot.error.message
                      : 'Failed to create game.'}
                  </p>
                </Show>
                <Show when={createBotVsBot.isError}>
                  <p class="text-destructive text-sm">
                    {createBotVsBot.error instanceof Error
                      ? createBotVsBot.error.message
                      : 'Failed to create bot-vs-bot game.'}
                  </p>
                </Show>

                <div class="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="bronze"
                    disabled={!canSubmit()}
                    onClick={handleCreateVsBot}
                  >
                    {createVsBot.isPending ? 'Creating…' : 'Start vs bot'}
                  </Button>
                  <Button
                    type="button"
                    variant="iron"
                    disabled={!canSubmit()}
                    onClick={handleCreateBotVsBot}
                  >
                    {createBotVsBot.isPending
                      ? 'Creating…'
                      : 'Start bot vs bot'}
                  </Button>
                </div>
              </Show>
            </Show>
          </Show>
        </CardContent>
      </Card>
    </main>
  );
}
