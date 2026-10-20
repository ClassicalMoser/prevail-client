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
import { PlayHandStrip } from './table/PlayHandStrip';
import { PlayInPlayRow } from './table/PlayInPlayRow';
import { PlaySeatPiles } from './table/PlaySeatPiles';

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
 * white's is at the top. Both hands are the real cards. Nothing here is clicked
 * except Step, which plays one bot choice on the server.
 */
export function BotVsBotPage(): JSX.Element {
  const params = useParams({ from: '/admin/play/bot-vs-bot/$gameId' });
  const gameId = createMemo(() => params().gameId);
  const table = useBotVsBotTable(gameId);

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
          <div class="texture-limestone relative flex min-h-0 min-w-0 flex-1 flex-col overflow-visible bg-limestone">
            <div class="pointer-events-none relative z-2 grid shrink-0 grid-cols-[1fr_auto_1fr] items-end gap-2 px-3 pt-1.5 pb-1.5">
              <PlaySeatPiles
                economy={() => table.cardEconomy().white}
                align="start"
              />
              <PlayHandStrip
                side={white}
                handCards={table.whiteHand}
                selectable={() => false}
                choicePending={() => false}
                canRefuseCommit={() => false}
                onHandCardActivate={ignoreCard}
                onRefuseCommit={ignoreCard}
              />
              <div aria-hidden="true" />
            </div>
            <div class="relative z-1 flex min-h-0 min-w-0 flex-1 gap-1.5 overflow-visible">
              <PlayInPlayRow slots={table.playCardSlots} nearSide={black} />
              <div class="flex min-h-0 min-w-0 flex-1 flex-row items-stretch justify-center overflow-visible px-2.5 pt-1 pb-1.5">
                <div class="@container-size flex min-h-0 min-w-0 flex-1 items-center justify-center">
                  <BoardComponent
                    board={table.board}
                    cells={table.boardCells}
                  />
                </div>
                <PlayInitiativeMark
                  edge={() =>
                    initiativeScreenEdge(table.initiative(), 'canonical')
                  }
                  label={() => initiativeLabel(table.initiative())}
                />
              </div>
            </div>
            <div class="pointer-events-none relative z-6 grid shrink-0 grid-cols-[1fr_auto_1fr] items-end gap-2 px-3">
              <PlaySeatPiles
                economy={() => table.cardEconomy().black}
                align="start"
              />
              <PlayHandStrip
                side={black}
                handCards={table.blackHand}
                selectable={() => false}
                choicePending={() => false}
                canRefuseCommit={() => false}
                onHandCardActivate={ignoreCard}
                onRefuseCommit={ignoreCard}
              />
              <div aria-hidden="true" />
            </div>
          </div>
        }
      >
        {(message) => (
          <p class="text-muted-foreground p-4 text-sm">{message()}</p>
        )}
      </Show>
    </main>
  );
}
