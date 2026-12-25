import {
  boardGridLayout,
  boardOrientationForSeat,
  handStripControl,
  initiativeLabel,
  initiativeScreenEdge,
  seatTableTitle,
  useCore,
  useSeatPlaySession,
} from '@application';
import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';
import { BoardComponent } from '@interface/board';
import { useDrawer } from '@interface/components';
import { useParams, useSearch } from '@tanstack/solid-router';
import { createMemo, Show } from 'solid-js';
import type { JSX } from 'solid-js';
import { PlayHandStrip } from './table/PlayHandStrip';
import { PlayInitiativeMark } from './chrome/PlayInitiativeMark';
import { PlayLiveRegion } from './chrome/PlayLiveRegion';
import { PlayActionBar } from './PlayActionBar';
import {
  TableGauge,
  TableLogDrawer,
  useTableLog,
} from './chrome/TableLogDrawer';
import { PlayHeader } from './PlayHeader';
import { PlayInPlayRow } from './table/PlayInPlayRow';
import { PlayOpponentHand } from './table/PlayOpponentHand';
import { parseSide } from './playPageHelpers';
import { PlaySeatPiles } from './table/PlaySeatPiles';
import { useCardFlights } from './table/useCardFlights';
import { PlayReserveDrawer } from './table/PlayReserveDrawer';
import { PlayTableFrame } from './table/PlayTableFrame';
import { TablePlaceholder } from './table/TablePlaceholder';

/**
 * One seat at the table.
 * The session hook owns signals and intents. This page only places them.
 * It does not read `LegalPlayerChoiceOptions`, and it does not rebuild a cell.
 *
 * The rail is a quarter of the table: both seats' piles and in-play slabs,
 * empty or not. The other column is the far hand, the board, then the near
 * hand. Near is this seat's belt. The cards and the words stay White and
 * Black. A finished game keeps the rail and the board, drops the hands, and
 * the board stops taking clicks.
 * An unknown side param is a dead end. It is not coerced into a seat.
 */
// The player sits at one side of the table: their hand and piles near, the
// opponent's far, the board between, the choice rail below. Mounted by the
// route `/admin/play/$gameId/$side`. It reads `core.game` (the shared snapshot
// projections) and the seat session, and hands accessors down.
// TODO(composition): the `() => ...` wrappers around the session's accessors (`() => session.cardEconomy()[farSide()]` and the like) are thunks around values the page could pass as accessors (DESIGN: pass the accessor).
// TODO(wrong): the opponent's last move is not in the live region's sentence; no module words a move in plain terms yet (see `tableAnnouncement`).
export function PlayPage(): JSX.Element {
  // The route says which table and which seat; both are read as accessors so a
  // route change reseats the page.
  const params = useParams({ from: '/admin/play/$gameId/$side' });
  // A seat opened on a room says so in its address: until a second player
  // joins there is no game, and the page says what it waits for.
  const search = useSearch({ from: '/admin/play/$gameId/$side' });
  const awaitingOpponent = (): boolean => search().room === true;
  const core = useCore();

  const side = createMemo(() => parseSide(params().side));
  const gameId = createMemo(() => params().gameId);

  return (
    // `clip`, not `hidden`: the hand runs off the table under the bar, and
    // a hidden overflow would still scroll to show a card that takes focus.
    <main class="flex h-full min-h-0 flex-col overflow-clip">
      {/* An unreadable side is not coerced into a seat; the player is told. */}
      <Show
        when={side()}
        fallback={
          <p class="text-destructive p-4 text-sm">
            Invalid seat side. Use white or black.
          </p>
        }
      >
        {(humanSide) => {
          // The seat's session opens only once the route names a real side,
          // so an unreadable side connects no socket at all. It closes when
          // this branch does.
          const session = useSeatPlaySession(
            gameId,
            humanSide,
            awaitingOpponent,
          );
          // The log beside the table, opened from the gauge or with `L`.
          const log = useTableLog();
          // The armies over the rail, opened from its edge or with `A`; it
          // opens by itself while the seat has units to place.
          const reserve = useDrawer({
            key: 'a',
            opensItself: session.showSetupStrip,
          });

          // Cards fly between piles, hands and slots as events land, so the
          // player sees where a played card went. It is a side effect on the
          // DOM, not a view.
          useCardFlights(session.cardFlights);

          // A finished game keeps the table but takes no more input (§11).
          const gameFinished = createMemo(
            () => core.game.outcome().status !== 'ongoing',
          );

          // The board takes no clicks when the game is over, while the
          // seat waits for the server's answer to the choice it sent, or
          // while the player looks back at a past point in the log.
          const boardHeld = (): boolean =>
            gameFinished() ||
            session.choicePending() ||
            session.timeline.viewing() !== undefined;

          // Whether the hand is live is a fact about the open choice, read
          // once here.
          const handControl = createMemo(() =>
            handStripControl(session.choicePresentation()),
          );

          // The opponent is the other side, so the far piles and hand are
          // theirs.
          const farSide = (): PlayerSide =>
            humanSide() === 'white' ? 'black' : 'white';

          // Escape cancels a staged selection, the same action as the Cancel
          // control (UI.md Input). A layer that handled the key itself (a
          // popover or select closing on Escape) has marked it handled, and
          // a key typed inside a dialog is not the table's, so neither is
          // taken. With nothing staged the key does nothing.
          const cancelOnEscape = (event: KeyboardEvent): void => {
            if (event.key !== 'Escape' || event.defaultPrevented) {
              return;
            }
            const target = event.target;
            const inLayer =
              target instanceof Element &&
              target.closest(
                '[role="dialog"], [role="listbox"], [role="menu"]',
              ) !== null;
            if (inLayer || !session.canUndo()) {
              return;
            }
            event.preventDefault();
            session.onResetSelection();
          };
          return (
            // `contents` adds no box: it only gives the key listener a node
            // that holds the whole game, so a key typed elsewhere on the page
            // never fires the shortcut.
            <div
              class="contents"
              role="presentation"
              onKeyDown={(event) => {
                cancelOnEscape(event);
                log.onKeyDown(event);
                reserve.onKeyDown(event);
              }}
            >
              {/* One polite live region for the whole page, always mounted. */}
              <PlayLiveRegion text={session.announcement} />
              {/* The table's name, for a screen reader's heading list; the
                  header and the board already show it to the eye. */}
              <h1 class="sr-only">{seatTableTitle(humanSide())}</h1>
              <PlayHeader
                humanSide={humanSide}
                session={session}
                hasGameState={session.table.hasGameState}
                roundNumber={session.table.roundNumber}
                phaseLabel={session.table.phaseLabel}
                outcome={session.table.outcome}
              />

              {/* Until a game is on the table, a sentence says why, as at a
                  watch. */}
              <Show
                when={session.placeholder()}
                fallback={
                  <>
                    {/* The table is oak (MATERIALS.md: wood is the play table). */}
                    <div class="flex min-h-0 min-w-0 flex-1 flex-row">
                      {/* The table's own edges cut the hands sideways, so a spread hand */}
                      {/* stops at the table, which narrows when the log opens; upward and */}
                      {/* down it stays open, for a card rising over the board or tucked */}
                      {/* under the bar. */}
                      <div class="texture-wood-15 relative flex min-h-0 min-w-0 flex-1 flex-col overflow-x-clip overflow-y-visible bg-wood">
                        {/* A finished game drops the hands, keeps the rest. */}
                        <PlayTableFrame
                          boardShape={() =>
                            boardGridLayout(session.table.board())
                          }
                          // The hands drop at the end, but a point looked
                          // back to before it still has them.
                          hands={() =>
                            session.table.outcome().status === 'ongoing'
                          }
                          farPiles={
                            <PlaySeatPiles
                              economy={() => session.cardEconomy()[farSide()]}
                              side={farSide()}
                            />
                          }
                          nearPiles={
                            <PlaySeatPiles
                              economy={() => session.cardEconomy()[humanSide()]}
                              side={humanSide()}
                            />
                          }
                          inPlay={
                            <PlayInPlayRow
                              slots={session.playCardSlots}
                              describe={(card) =>
                                session.table.describeCommandCard()(card)
                              }
                              nearSide={humanSide}
                            />
                          }
                          farHand={
                            <PlayOpponentHand
                              side={farSide}
                              count={() =>
                                session.cardEconomy()[farSide()].hand
                              }
                            />
                          }
                          nearHand={
                            <PlayHandStrip
                              side={humanSide}
                              handCards={session.handCards}
                              describe={(card) =>
                                session.table.describeCommandCard()(card)
                              }
                              selectable={() => handControl() !== undefined}
                              choicePending={() =>
                                handControl()?.choicePending ?? false
                              }
                              canRefuseCommit={() =>
                                handControl()?.canRefuseCommit ?? false
                              }
                              onHandCardActivate={session.onHandCardActivate}
                              onRefuseCommit={session.onRefuseCommit}
                            />
                          }
                          // While the seat sets up, its own army is the
                          // setup roster, which it picks from and whose
                          // counts fall as it stages units (the session's
                          // `ownArmy`); otherwise both are the table shown's.
                          reserve={
                            <PlayReserveDrawer
                              drawer={reserve}
                              far={{
                                side: farSide,
                                groups: () =>
                                  session.table.reserve()[farSide()],
                              }}
                              near={{
                                side: humanSide,
                                groups: session.ownArmy,
                                pick: {
                                  active: session.showSetupStrip,
                                  choicePending: session.choicePending,
                                  onSelect: session.onSelectSetupUnitType,
                                },
                              }}
                            />
                          }
                          board={
                            <BoardComponent
                              board={session.table.board}
                              cells={session.boardCells}
                              orientation={() =>
                                boardOrientationForSeat(humanSide())
                              }
                              movePlayback={session.movePlayback}
                              onMovePlaybackDone={session.onMovePlaybackDone}
                              // A finished board takes no clicks, facings or previews;
                              // the handlers are withdrawn, not the board hidden.
                              // While a choice is on its way to the server the board
                              // takes no clicks either, as the hand and the rail do,
                              // so a second click cannot send the choice again.
                              onCellClick={
                                boardHeld() ? undefined : session.onCellClick
                              }
                              onFacingClick={
                                boardHeld() ? undefined : session.onFacingClick
                              }
                              onMovePreview={
                                gameFinished()
                                  ? undefined
                                  : session.onMovePreview
                              }
                              onMovePreviewEnd={
                                gameFinished()
                                  ? undefined
                                  : session.onMovePreviewEnd
                              }
                            />
                          }
                          // The mark sits on the edge of the board that holds
                          // initiative (§4.1), in this seat's frame.
                          initiative={
                            <PlayInitiativeMark
                              edge={() =>
                                initiativeScreenEdge(
                                  session.table.initiative(),
                                  boardOrientationForSeat(humanSide()),
                                )
                              }
                              label={() =>
                                initiativeLabel(session.table.initiative())
                              }
                            />
                          }
                        />
                      </div>
                      <TableGauge log={log} timeline={session.timeline} />
                      <TableLogDrawer log={log} timeline={session.timeline} />
                    </div>

                    {/* The rail is below, so acting need not cross the board. */}
                    <PlayActionBar
                      session={session}
                      outcome={core.game.outcome}
                    />
                  </>
                }
              >
                {(message) => <TablePlaceholder message={message} />}
              </Show>
            </div>
          );
        }}
      </Show>
    </main>
  );
}
