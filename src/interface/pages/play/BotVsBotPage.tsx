import {
  initiativeLabel,
  initiativeScreenEdge,
  useBotVsBotTable,
} from '@application';
import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';
import { BoardComponent } from '@interface/board';
import { useParams } from '@tanstack/solid-router';
import { createMemo, Show } from 'solid-js';
import type { JSX } from 'solid-js';
import { BotVsBotHeader } from './chrome/BotVsBotHeader';
import { PlayInitiativeMark } from './chrome/PlayInitiativeMark';
import { useCardFlights } from './table/useCardFlights';
import { PlayHandStrip } from './table/PlayHandStrip';
import { PlayInPlayRow } from './table/PlayInPlayRow';
import { PlaySeatPiles } from './table/PlaySeatPiles';
import { PlayTableFrame } from './table/PlayTableFrame';

const white = (): PlayerSide => {
  const side: PlayerSide = 'white';
  return side;
};

const black = (): PlayerSide => {
  const side: PlayerSide = 'black';
  return side;
};

// The strips require a click handler. Selectable stays false, so this is never called.
const ignoreCard = (): void => {
  // Both seats are bots. A card here is only shown.
};

/**
 * Both bots, no seat.
 * The board stays in the canonical frame: black's belt is at the bottom,
 * white's is at the top. The rail holds both seats' piles and in-play slabs.
 * Both hands are the real cards, above and below the board. Nothing here is
 * clicked except Step, which plays one bot choice on the server.
 */
export function BotVsBotPage(): JSX.Element {
  const params = useParams({ from: '/admin/play/bot-vs-bot/$gameId' });
  const gameId = createMemo(() => params().gameId);
  const table = useBotVsBotTable(gameId);
  useCardFlights(table.cardFlights);

  return (
    <main class="flex h-full min-h-0 flex-col overflow-hidden">
      <BotVsBotHeader
        hasGame={table.hasGame}
        roundNumber={table.roundNumber}
        phaseLabel={table.phaseLabel}
        outcome={table.outcome}
        stepLabel={table.stepLabel}
        canStep={table.canStep}
        stepPending={table.stepPending}
        stepError={table.stepError}
        onStep={table.step}
      />
      <Show
        when={table.placeholder()}
        fallback={
          <div class="ground-dark texture-wood-7 relative flex min-h-0 min-w-0 flex-1 flex-col overflow-visible bg-wood">
            <PlayTableFrame
              hands={() => true}
              farPiles={
                <PlaySeatPiles
                  economy={() => table.cardEconomy().white}
                  side="white"
                  align="start"
                />
              }
              nearPiles={
                <PlaySeatPiles
                  economy={() => table.cardEconomy().black}
                  side="black"
                  align="start"
                />
              }
              inPlay={
                <PlayInPlayRow slots={table.playCardSlots} nearSide={black} />
              }
              farHand={
                <PlayHandStrip
                  side={white}
                  handCards={table.whiteHand}
                  selectable={() => false}
                  choicePending={() => false}
                  canRefuseCommit={() => false}
                  open={() => 'down'}
                  onHandCardActivate={ignoreCard}
                  onRefuseCommit={ignoreCard}
                />
              }
              nearHand={
                <PlayHandStrip
                  side={black}
                  handCards={table.blackHand}
                  selectable={() => false}
                  choicePending={() => false}
                  canRefuseCommit={() => false}
                  onHandCardActivate={ignoreCard}
                  onRefuseCommit={ignoreCard}
                />
              }
              board={
                <BoardComponent
                  board={table.board}
                  cells={table.boardCells}
                  movePlayback={table.movePlayback}
                  onMovePlaybackDone={table.onMovePlaybackDone}
                />
              }
              initiative={
                <PlayInitiativeMark
                  edge={() =>
                    initiativeScreenEdge(table.initiative(), 'canonical')
                  }
                  label={() => initiativeLabel(table.initiative())}
                />
              }
            />
          </div>
        }
      >
        {(message) => (
          <p class="ground-light texture-leather-15 min-h-0 flex-1 bg-leather p-4 text-sm text-muted-foreground">
            {message()}
          </p>
        )}
      </Show>
    </main>
  );
}
