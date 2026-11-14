import {
  boardOrientationForSeat,
  handStripControl,
  initiativeLabel,
  initiativeScreenEdge,
  useCore,
  useSeatPlaySession,
} from '@application';
import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';
import { BoardComponent } from '@interface/board';
import { useParams } from '@tanstack/solid-router';
import { createMemo, Show } from 'solid-js';
import type { JSX } from 'solid-js';
import { PlayHandStrip } from './table/PlayHandStrip';
import { PlayInitiativeMark } from './chrome/PlayInitiativeMark';
import { PlayActionBar } from './PlayActionBar';
import { PlayHeader } from './PlayHeader';
import { PlayInPlayRow } from './table/PlayInPlayRow';
import { PlayOpponentHand } from './table/PlayOpponentHand';
import { parseSide } from './playPageHelpers';
import { PlaySeatPiles } from './table/PlaySeatPiles';
import { useCardFlights } from './table/useCardFlights';
import { PlaySetupUnitStrip } from './table/PlaySetupUnitStrip';
import { PlayTableFrame } from './table/PlayTableFrame';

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
export function PlayPage(): JSX.Element {
  const params = useParams({ from: '/admin/play/$gameId/$side' });
  const core = useCore();

  const side = createMemo(() => parseSide(params().side));
  const gameId = createMemo(() => params().gameId);

  const session = useSeatPlaySession(
    () => gameId(),
    () => side() ?? 'white',
  );

  useCardFlights(session.cardFlights);

  const gameFinished = createMemo(
    () => core.game.outcome().status !== 'ongoing',
  );
  const handControl = createMemo(() =>
    handStripControl(session.choicePresentation()),
  );

  return (
    <main class="flex h-full min-h-0 flex-col overflow-hidden">
      <Show
        when={side()}
        fallback={
          <p class="text-destructive p-4 text-sm">
            Invalid seat side. Use white or black.
          </p>
        }
      >
        {(humanSide) => {
          const farSide = (): PlayerSide =>
            humanSide() === 'white' ? 'black' : 'white';
          return (
            <>
              <PlayHeader
                humanSide={humanSide}
                session={session}
                hasGameState={core.game.hasGameState}
                roundNumber={core.game.roundNumber}
                phaseLabel={core.game.phaseLabel}
                outcome={core.game.outcome}
              />

              <div class="ground-dark texture-wood-15 relative flex min-h-0 min-w-0 flex-1 flex-col overflow-visible bg-wood">
                <PlayTableFrame
                  hands={() => !gameFinished()}
                  farPiles={
                    <PlaySeatPiles
                      economy={() => session.cardEconomy()[farSide()]}
                      side={farSide()}
                      align="start"
                    />
                  }
                  nearPiles={
                    <PlaySeatPiles
                      economy={() => session.cardEconomy()[humanSide()]}
                      side={humanSide()}
                      align="start"
                    />
                  }
                  inPlay={
                    <PlayInPlayRow
                      slots={session.playCardSlots}
                      nearSide={humanSide}
                    />
                  }
                  farHand={
                    <PlayOpponentHand
                      side={farSide}
                      count={() => session.cardEconomy()[farSide()].hand}
                    />
                  }
                  nearHand={
                    <Show
                      when={session.showSetupStrip()}
                      fallback={
                        <PlayHandStrip
                          side={humanSide}
                          handCards={session.handCards}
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
                    >
                      <PlaySetupUnitStrip
                        groups={session.setupUnitGroups}
                        choicePending={session.choicePending}
                        onSelectSetupUnitType={session.onSelectSetupUnitType}
                      />
                    </Show>
                  }
                  board={
                    <BoardComponent
                      board={core.game.board}
                      cells={session.boardCells}
                      orientation={() => boardOrientationForSeat(humanSide())}
                      movePlayback={session.movePlayback}
                      onMovePlaybackDone={session.onMovePlaybackDone}
                      onCellClick={
                        gameFinished() ? undefined : session.onCellClick
                      }
                      onFacingClick={
                        gameFinished() ? undefined : session.onFacingClick
                      }
                      onMovePreview={
                        gameFinished() ? undefined : session.onMovePreview
                      }
                      onMovePreviewEnd={
                        gameFinished() ? undefined : session.onMovePreviewEnd
                      }
                    />
                  }
                  initiative={
                    <PlayInitiativeMark
                      edge={() =>
                        initiativeScreenEdge(
                          core.game.initiative(),
                          boardOrientationForSeat(humanSide()),
                        )
                      }
                      label={() => initiativeLabel(core.game.initiative())}
                    />
                  }
                />
              </div>

              <PlayActionBar session={session} outcome={core.game.outcome} />
            </>
          );
        }}
      </Show>
    </main>
  );
}
