import {
  boardGridLayout,
  botVsBotTableTitle,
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
import { PlayLiveRegion } from './chrome/PlayLiveRegion';
import {
  TableGauge,
  TableLogDrawer,
  useTableLog,
} from './chrome/TableLogDrawer';
import { useTableDrawer } from './chrome/useTableDrawer';
import { PlayReserveDrawer, ReserveEdge } from './table/PlayReserveDrawer';
import { useCardFlights } from './table/useCardFlights';
import { PlayHandStrip } from './table/PlayHandStrip';
import { PlayInPlayRow } from './table/PlayInPlayRow';
import { PlaySeatPiles } from './table/PlaySeatPiles';
import { PlayTableFrame } from './table/PlayTableFrame';
import { TablePlaceholder } from './table/TablePlaceholder';

// The two fixed seats of a watch, as accessors because the table components
// take accessors.
const white = (): PlayerSide => {
  const side: PlayerSide = 'white';

  // The first side.
  return side;
};

const black = (): PlayerSide => {
  const side: PlayerSide = 'black';

  // The second side.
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
// The watcher sees two bots at a table, both hands open, and steps the game one
// choice at a time. Mounted by the route `/admin/play/bot-vs-bot/$gameId`. It
// reads `useBotVsBotTable`, which holds its own snapshot and projections.
// TODO(composition): the table keeps its own `GameState`, board cells, phase label and outcome instead of the shared `createGameStateProjections` (assessment, twoContainers); this page and `PlayPage` repeat the same table frame.
export function BotVsBotPage(): JSX.Element {
  // One watch per game id; the hook opens the watch socket for it.
  const params = useParams({ from: '/admin/play/bot-vs-bot/$gameId' });
  const gameId = createMemo(() => params().gameId);
  const table = useBotVsBotTable(gameId);
  // Cards fly between piles and hands as events land, as at a seat.
  useCardFlights(table.cardFlights);
  // The log beside the table, opened from the gauge or with `L`.
  const log = useTableLog();
  // The reserve over the rail, opened from its edge or with `R`; it opens by
  // itself while either side has units to place.
  const reserve = useTableDrawer('r', () => {
    const { white: whiteArmy, black: blackArmy } = table.game.reserve();
    return [...whiteArmy, ...blackArmy].some((group) => group.remaining > 0);
  });

  return (
    // `clip`, not `hidden`: the hand runs off the table under the bar, and
    // a hidden overflow would still scroll to show a card that takes focus.
    <main class="flex h-full min-h-0 flex-col overflow-clip">
      {/* `contents` adds no box: it gives the key listener a node holding */}
      {/* the whole watch, so a key typed elsewhere never fires `L`. */}
      <div
        class="contents"
        role="presentation"
        onKeyDown={(event) => {
          log.onKeyDown(event);
          reserve.onKeyDown(event);
        }}
      >
        {/* One polite live region for the whole page, always mounted. */}
        <PlayLiveRegion text={table.announcement} />
        {/* The watch's name, for a screen reader's heading list. */}
        <h1 class="sr-only">{botVsBotTableTitle()}</h1>
        <BotVsBotHeader
          hasGame={table.game.hasGameState}
          roundNumber={table.game.roundNumber}
          phaseLabel={table.game.phaseLabel}
          outcome={table.game.outcome}
          connectionStatus={table.connectionStatus}
          stepLabel={table.stepLabel}
          canStep={table.canStep}
          stepPending={table.stepPending}
          stepError={table.stepError}
          streamFault={table.streamFault}
          onStep={table.step}
        />
        {/* Until the first snapshot the table shows why, not an empty board. */}
        <Show
          when={table.placeholder()}
          fallback={
            // The log opens on the right and narrows the table beside it.
            <div class="flex min-h-0 min-w-0 flex-1 flex-row">
              {/* The reserve's edge, on the left as the gauge is on the right. */}
              <ReserveEdge drawer={reserve} />
              {/* The table's own edges cut the hands sideways, so a spread hand */}
              {/* stops at the table, which narrows when the log opens; upward and */}
              {/* down it stays open, for a card rising over the board or tucked */}
              {/* under the bar. */}
              <div class="texture-wood-15 relative flex min-h-0 min-w-0 flex-1 flex-col overflow-x-clip overflow-y-visible bg-wood">
                {/* Hands are always shown: a watch has no setup or end. */}
                <PlayTableFrame
                  boardShape={() => boardGridLayout(table.game.board())}
                  hands={() => true}
                  farPiles={
                    <PlaySeatPiles
                      economy={() => table.game.cardEconomy().white}
                      side="white"
                      align="start"
                    />
                  }
                  nearPiles={
                    <PlaySeatPiles
                      economy={() => table.game.cardEconomy().black}
                      side="black"
                      align="start"
                    />
                  }
                  inPlay={
                    <PlayInPlayRow
                      slots={table.game.playCardSlots}
                      describe={(card) =>
                        table.game.describeCommandCard()(card)
                      }
                      nearSide={black}
                    />
                  }
                  // White's hand is face down, as the opponent's is at a seat, so
                  // the two hands are told apart; both are real cards.
                  farHand={
                    <PlayHandStrip
                      side={white}
                      handCards={table.whiteHand}
                      describe={(card) =>
                        table.game.describeCommandCard()(card)
                      }
                      // No card can be chosen: both seats are bots.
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
                      describe={(card) =>
                        table.game.describeCommandCard()(card)
                      }
                      selectable={() => false}
                      choicePending={() => false}
                      canRefuseCommit={() => false}
                      onHandCardActivate={ignoreCard}
                      onRefuseCommit={ignoreCard}
                    />
                  }
                  // No click handlers are passed, so the board only shows the game.
                  board={
                    <BoardComponent
                      board={table.game.board}
                      cells={table.boardCells}
                      movePlayback={table.movePlayback}
                      onMovePlaybackDone={table.onMovePlaybackDone}
                    />
                  }
                  // Both reserves are only read: both seats are bots.
                  reserve={
                    <PlayReserveDrawer
                      drawer={reserve}
                      far={{
                        side: white,
                        groups: () => table.game.reserve().white,
                      }}
                      near={{
                        side: black,
                        groups: () => table.game.reserve().black,
                      }}
                    />
                  }
                  // The board stays canonical, so initiative is read on that frame.
                  initiative={
                    <PlayInitiativeMark
                      edge={() =>
                        initiativeScreenEdge(
                          table.game.initiative(),
                          'canonical',
                        )
                      }
                      label={() => initiativeLabel(table.game.initiative())}
                    />
                  }
                />
              </div>
              <TableGauge log={log} timeline={table.timeline} />
              <TableLogDrawer log={log} timeline={table.timeline} />
            </div>
          }
        >
          {(message) => <TablePlaceholder message={message} />}
        </Show>
      </div>
    </main>
  );
}
