import {
  boardOrientationForSeat,
  handStripControl,
  initiativeEdgeForSeat,
  initiativeForSeat,
  useCore,
  useSeatPlaySession,
} from '@application';
import { BoardComponent } from '@interface/board';
import { useParams } from '@tanstack/solid-router';
import { createMemo, Show } from 'solid-js';
import type { JSX } from 'solid-js';
import { PlayHandStrip } from './PlayHandStrip';
import { PlayInitiativeMark } from './PlayInitiativeMark';
import { PlayHeader } from './PlayHeader';
import { PlayInPlayRow } from './PlayInPlayRow';
import { PlayOpponentHand } from './PlayOpponentHand';
import { parseSide } from './playPageHelpers';
import { PlaySeatPiles } from './PlaySeatPiles';
import { PlaySetupUnitStrip } from './PlaySetupUnitStrip';

export function PlayPage(): JSX.Element {
  const params = useParams({ from: '/admin/play/$gameId/$side' });
  const core = useCore();

  const side = createMemo(() => parseSide(params().side));
  const gameId = createMemo(() => params().gameId);

  const session = useSeatPlaySession(
    () => gameId(),
    () => side() ?? 'white',
  );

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
        {(humanSide) => (
          <>
            <PlayHeader
              humanSide={humanSide}
              session={session}
              hasGameState={core.game.hasGameState}
              roundNumber={core.game.roundNumber}
              phaseLabel={core.game.phaseLabel}
              outcome={core.game.outcome}
            />

            <div class="texture-limestone relative flex min-h-0 min-w-0 flex-1 flex-col overflow-visible bg-limestone">
              <Show when={!gameFinished()}>
                <div class="pointer-events-none relative z-2 grid shrink-0 grid-cols-[1fr_auto_1fr] items-end gap-2 px-3 pt-1.5 pb-1.5">
                  <PlaySeatPiles
                    economy={() => session.cardEconomy().opponent}
                    align="start"
                  />
                  <PlayOpponentHand
                    count={() => session.cardEconomy().opponent.hand}
                  />
                  <div aria-hidden="true" />
                </div>
              </Show>
              <div class="relative z-1 flex min-h-0 min-w-0 flex-1 gap-1.5 overflow-visible">
                <Show when={!gameFinished()}>
                  <PlayInPlayRow
                    you={() => session.playCardSlots().you}
                    opponent={() => session.playCardSlots().opponent}
                    humanSide={humanSide}
                  />
                </Show>
                <div class="flex min-h-0 min-w-0 flex-1 flex-row items-stretch justify-center overflow-visible px-2.5 pt-1 pb-1.5">
                  <div class="@container-size flex min-h-0 min-w-0 flex-1 items-center justify-center">
                    <BoardComponent
                      board={core.game.board}
                      cells={session.boardCells}
                      orientation={() => boardOrientationForSeat(humanSide())}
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
                  </div>
                  <PlayInitiativeMark
                    edge={() =>
                      initiativeEdgeForSeat(core.game.initiative(), humanSide())
                    }
                    label={() =>
                      initiativeForSeat(core.game.initiative(), humanSide())
                    }
                  />
                </div>
              </div>
              <Show when={!gameFinished()}>
                <div class="pointer-events-none relative z-6 grid shrink-0 grid-cols-[1fr_auto_1fr] items-end gap-2 px-3">
                  <PlaySeatPiles
                    economy={() => session.cardEconomy().you}
                    align="start"
                  />
                  <Show
                    when={session.showSetupStrip()}
                    fallback={
                      <PlayHandStrip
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
                  <div aria-hidden="true" />
                </div>
              </Show>
            </div>
          </>
        )}
      </Show>
    </main>
  );
}
