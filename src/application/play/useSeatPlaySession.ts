import type {
  FailValidationResult,
  GameModeName,
  GameState,
  PlayerChoiceEvent,
  PlayerSide,
  UnitSupport,
} from '@classicalmoser/prevail-rules/domain';
import { useAuth } from '@application/authContext';
import { useCore } from '@application/coreContext';
import { useGameSeat } from '@application/serverPortsContext';
import type {
  GameSeatConnectionStatus,
  PlayBoardCellView,
  PlayChoicePresentation,
  PlayHandCardView,
  PlayRemainingCommandsView,
  PlaySetupUnitGroup,
  PlayViewIntents,
} from '@ports';
import {
  createEffect,
  createMemo,
  createSignal,
  onCleanup,
  untrack,
} from 'solid-js';
import type { Accessor } from 'solid-js';
import {
  ingestFoldedGameState,
  ingestSeatSnapshot,
  subscribeRouteGame,
} from './gameStateIngest';
import type { CardEconomyView } from './cardEconomyFromState';
import type { CombatContextView } from './combatContextFromState';
import type { IssuedCommandView, PlayCardSlotView } from './playVisibility';
import { createSeatPlayActions } from './seatPlayActions';
import { createSeatPlayViewMemos } from './seatPlayViewMemos';
import { bindSeatSelection } from './seatSelectionSync';
import { createSeatStreamSession } from './seatStreamSession';
import {
  handCardsFromState,
  isCommitChoiceType,
  legalOptionsForSeat,
  resetStagedSelection,
} from './selection';
import type { SeatSelection } from './selection';
import { submitPlayerChoice } from './submitPlayerChoice';

type UseSeatPlaySessionResult = {
  connectionStatus: Accessor<GameSeatConnectionStatus>;
  choiceRejectedMessage: Accessor<string | undefined>;
  choicePending: Accessor<boolean>;
  canRetry: Accessor<boolean>;
  canUndo: Accessor<boolean>;
  choicePresentation: Accessor<PlayChoicePresentation | undefined>;
  boardCells: Accessor<Readonly<Partial<Record<string, PlayBoardCellView>>>>;
  setupUnitGroups: Accessor<PlaySetupUnitGroup[]>;
  showSetupStrip: Accessor<boolean>;
  handCards: Accessor<PlayHandCardView[]>;
  remainingCommandsView: Accessor<PlayRemainingCommandsView>;
  waitHint: Accessor<string | undefined>;
  pressure: Accessor<string | undefined>;
  playCardSlots: Accessor<{
    you: PlayCardSlotView;
    opponent: PlayCardSlotView;
  }>;
  issuedCommands: Accessor<IssuedCommandView[]>;
  cardEconomy: Accessor<CardEconomyView>;
  combatContext: Accessor<CombatContextView | undefined>;
  selection: Accessor<SeatSelection>;
  /** Inspect a unit's move range without selecting it. */
  onMovePreview: (coordinate: string) => void;
  onMovePreviewEnd: () => void;
} & PlayViewIntents;

function resolveUnitSupportForHandCard(
  state: GameState | undefined,
  side: PlayerSide,
  cardId: string,
): UnitSupport | undefined {
  if (state === undefined) {
    return undefined;
  }
  const cards = handCardsFromState(state, side);
  const card = cards.find((entry) => entry.id === cardId);
  if (card === undefined) {
    return undefined;
  }
  return card.unitSupport;
}

/**
 * Solid wire-up for seat play: signals, memos, and session lifecycle.
 * Public surface matches `@ports/play` presentation + intents.
 */
function useSeatPlaySession(
  gameId: Accessor<string>,
  side: Accessor<PlayerSide>,
): UseSeatPlaySessionResult {
  const core = useCore();
  const gameSeat = useGameSeat();
  const auth = useAuth();

  const ingestPorts = {
    setSubscribedGame: core.setSubscribedGame,
    ingest: core.ingestGameState,
  };

  const [connectionStatus, setConnectionStatus] =
    createSignal<GameSeatConnectionStatus>('connecting');
  const [choiceRejected, setChoiceRejected] = createSignal<
    FailValidationResult | undefined
  >();
  const [choicePending, setChoicePending] = createSignal(false);
  const [lastAttempt, setLastAttempt] = createSignal<
    PlayerChoiceEvent | undefined
  >();
  const [selection, setSelection] = createSignal<SeatSelection>(
    resetStagedSelection(),
  );
  const [movePreviewCoordinate, setMovePreviewCoordinate] = createSignal<
    string | undefined
  >();
  const [sendChoice, setSendChoice] = createSignal<
    ((choice: PlayerChoiceEvent) => boolean) | undefined
  >();
  const [gameMode, setGameMode] = createSignal<GameModeName>('mini');

  const legalOptions = createMemo(() =>
    legalOptionsForSeat(core.game.state(), side()),
  );

  bindSeatSelection({
    legalOptions,
    selection,
    setSelection,
    readGameState: () => core.game.state(),
    setChoicePending,
    setChoiceRejected,
    setLastAttempt,
  });

  createEffect(() => {
    const id = gameId();
    const humanSide = side();
    const getAccessToken = untrack(() => auth.getAccessToken);
    const initialGameMode = untrack(() => gameMode());

    setConnectionStatus('connecting');
    setChoiceRejected(undefined);
    setChoicePending(false);
    setLastAttempt(undefined);
    setSendChoice(undefined);
    subscribeRouteGame(ingestPorts, id, initialGameMode);

    const session = createSeatStreamSession({
      gameId: id,
      side: humanSide,
      connect: (args) => gameSeat.connect(args),
      getAccessToken: () => getAccessToken(['game:play']),
      readGameState: () => core.game.state(),
      initialGameMode,
      onStatus: setConnectionStatus,
      onSnapshot: (game) => {
        setGameMode(game.gameMode);
        ingestSeatSnapshot(ingestPorts, game);
        setChoiceRejected(undefined);
      },
      onFoldedState: (change) => {
        ingestFoldedGameState(ingestPorts, change);
      },
      onRejected: setChoiceRejected,
      onUnlockPending: () => {
        setChoicePending(false);
      },
      onSendReady: (send) => {
        setSendChoice(() => send);
      },
    });

    // eslint-disable-next-line @typescript-eslint/no-floating-promises -- fire-and-forget connect
    session.start();
    onCleanup(() => {
      session.dispose();
      setSendChoice(undefined);
      setChoicePending(false);
    });
  });

  const submit = (choice: PlayerChoiceEvent): void => {
    submitPlayerChoice(
      {
        choicePending,
        readGameState: () => core.game.state(),
        sendChoice,
        setChoicePending,
        setLastAttempt,
        setChoiceRejected,
      },
      choice,
    );
  };

  const actions = createSeatPlayActions({
    choicePending,
    setChoicePending,
    setChoiceRejected,
    legalOptions,
    selection,
    setSelection,
    readGameState: () => core.game.state(),
    lastAttempt,
    submit,
  });

  const view = createSeatPlayViewMemos({
    legalOptions,
    selection,
    choicePending,
    choiceRejected,
    lastAttempt,
    side,
    readGameState: () => core.game.state(),
    board: core.game.board,
    phaseSummary: core.game.phaseSummary,
    outcome: core.game.outcome,
    routedCount: () => core.game.routedUnits()?.length ?? 0,
    lostCommanders: () => core.game.lostCommanders() ?? [],
    movePreviewCoordinate,
  });

  const onChoiceItem = (id: string): void => {
    const item = view.choiceItemsInternal().find((entry) => entry.id === id);
    if (item !== undefined) {
      actions.onChoiceItem(item);
    }
  };

  const onSelectSetupUnitType = (typeId: string): void => {
    const pick = view.setupUnitPicks().get(typeId);
    if (pick !== undefined) {
      actions.onSelectSetupUnit(pick);
    }
  };

  const onHandCardActivate = (cardId: string): void => {
    const options = legalOptions();
    if (options === undefined) {
      return;
    }
    if (options.choiceType === 'chooseRoutDiscard') {
      actions.onToggleRoutCard(cardId);
      return;
    }
    if (options.choiceType === 'assignUnitSupport') {
      const support = resolveUnitSupportForHandCard(
        core.game.state(),
        side(),
        cardId,
      );
      if (support !== undefined) {
        actions.onSelectAssignUnitSupportCard({ unitSupport: support });
      }
      return;
    }
    if (
      options.choiceType === 'chooseCard' ||
      isCommitChoiceType(options.choiceType)
    ) {
      actions.onChooseCardId(cardId);
    }
  };

  return {
    connectionStatus,
    choiceRejectedMessage: view.choiceRejectedMessage,
    choicePending,
    canRetry: view.canRetry,
    canUndo: view.canUndo,
    choicePresentation: view.choicePresentation,
    boardCells: view.boardCells,
    setupUnitGroups: view.setupUnitGroups,
    showSetupStrip: view.showSetupStrip,
    handCards: view.handCards,
    remainingCommandsView: view.remainingCommandsView,
    waitHint: view.waitHint,
    pressure: view.pressure,
    playCardSlots: view.playCardSlots,
    issuedCommands: view.issuedCommands,
    cardEconomy: view.cardEconomy,
    combatContext: view.combatContext,
    selection,
    onCellClick: actions.onCellClick,
    onMovePreview: setMovePreviewCoordinate,
    onMovePreviewEnd: () => {
      setMovePreviewCoordinate(undefined);
    },
    onFacingClick: actions.onFacingClick,
    onChoiceItem,
    onSelectSetupUnitType,
    onSelectIssueCommand: actions.onSelectIssueCommand,
    onConfirmIssueCommand: actions.onConfirmIssueCommand,
    onDoneIssuingCommands: actions.onDoneIssuingCommands,
    onRefuseCommit: actions.onRefuseCommit,
    onConfirmPerformRangedAttack: actions.onConfirmPerformRangedAttack,
    onConfirmAssignUnitSupport: actions.onConfirmAssignUnitSupport,
    onHandCardActivate,
    onUndo: actions.onUndo,
    onResetSelection: actions.onResetSelection,
    onRetryLastChoice: actions.onRetryLastChoice,
    clearRejection: actions.clearRejection,
  };
}

export {
  type PlayBoardCellView,
  type UseSeatPlaySessionResult,
  useSeatPlaySession,
};
