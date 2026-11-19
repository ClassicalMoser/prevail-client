import type {
  Coordinate,
  GameModeName,
  PlayerChoiceEvent,
  PlayerSide,
  UnitSupport,
} from '@classicalmoser/prevail-rules/domain';
import { useAuth } from '@application/authContext';
import { useCore } from '@application/coreContext';
import { useGameSeat } from '@application/serverPortsContext';
import type {
  TableConnectionStatus,
  PlayChoicePresentation,
  PlayHandCardView,
  PlayRemainingCommandsView,
  PlayViewIntents,
} from '@ports';
import type { BoardCellView, CardFlight, MovePlayback } from '@board';
import { createMemo, createSignal } from 'solid-js';
import type { Accessor } from 'solid-js';
import { armyGroupOfSetup } from '@stateViews';
import type {
  ArmyUnitTypeGroup,
  CardEconomyView,
  CombatContextView,
  PlayCardSlotsView,
} from '@stateViews';
import { createSeatPlayActions } from '../seatPlayActions';
import { bindSeatSelection } from './seatSelectionSync';
import { activateHandCard } from './activateHandCard';
import { legalOptionsForSeat } from '@selection';
import { watchSeatStream } from './watchSeatStream';
import type { SeatSelection } from '@selection';
import { submitPlayerChoice } from './submitPlayerChoice';
import { createSeatDraft } from './createSeatDraft';
import { createSeatSend } from './createSeatSend';
import { createSeatSubmission } from './createSeatSubmission';
import { createTableStream } from './createTableStream';
import type { TableTimeline } from './createTableStream';
import { createGameStateProjections } from '@application/gameState';
import type { GameStateProjections } from '@application/gameState';
import { createSeatPlayViewMemos } from '../viewMemos/createSeatPlayViewMemos';
import { createTableAnnouncementMemo } from '../viewMemos/tableAnnouncementMemo';
import { seatTurnLine } from '@hints';
import { tablePlaceholder } from '../stateViews/tablePlaceholder';

/**
 * What the play page reads and calls for one seat: the accessors that draw the
 * table, plus the intents the page fires. Built only by `useSeatPlaySession`.
 */
type UseSeatPlaySessionResult = {
  /** The socket's state, for the header. */
  connectionStatus: Accessor<TableConnectionStatus>;
  /** Loading, or why there is no game. Absent once a game is on the table. */
  placeholder: Accessor<string | undefined>;
  /**
   * The finished notice that the server refused the player's last choice, with
   * its reason; `undefined` when there is no notice.
   */
  choiceRejectedMessage: Accessor<string | undefined>;
  /**
   * What the page's polite live region says: the phase, whose turn, the
   * result of the seat's choice, a fault, the outcome. Empty before a game.
   */
  announcement: Accessor<string>;
  /** A server fault: the stream sent something this client cannot read. */
  streamFaultMessage: Accessor<string | undefined>;
  /** A choice is in flight. */
  choicePending: Accessor<boolean>;
  /** The last choice may be sent again. */
  canRetry: Accessor<boolean>;
  /** The draft holds a pick Undo can take back. */
  canUndo: Accessor<boolean>;
  /** The rail for the choice owed; `undefined` when none is. */
  choicePresentation: Accessor<PlayChoicePresentation | undefined>;
  /** Every board cell as drawn, with this seat's highlights. */
  boardCells: Accessor<Readonly<Partial<Record<Coordinate, BoardCellView>>>>;
  /**
   * This seat's army for the armies drawer: while it sets up, the setup
   * roster, whose counts fall as it stages units; otherwise the point shown's.
   */
  ownArmy: Accessor<ArmyUnitTypeGroup[]>;
  /** Whether deployment is on, so the strip is shown. */
  showSetupStrip: Accessor<boolean>;
  /** This seat's hand, lit for what the choice owed may pick. */
  handCards: Accessor<PlayHandCardView[]>;
  /** The commands each side may still issue (§4.3.3). */
  remainingCommandsView: Accessor<PlayRemainingCommandsView>;
  /** What the seat is waiting for; `undefined` when it is not waiting. */
  waitHint: Accessor<string | undefined>;
  /**
   * The chip for what the battle has cost so far: units routed (§9.3) and
   * commanders defeated (§4.2.8); `undefined` when nothing is lost.
   */
  pressure: Accessor<string | undefined>;
  /** The two cards in play this round (§4.1.2). */
  playCardSlots: Accessor<PlayCardSlotsView>;
  /** How many cards sit in each place (§10.1), for each side. */
  cardEconomy: Accessor<CardEconomyView>;
  /** The melee being resolved, for its rail; `undefined` outside melee. */
  combatContext: Accessor<CombatContextView | undefined>;
  /** The staged draft. */
  selection: Accessor<SeatSelection>;
  /** Cards about to fly between hand, in-play, and discard. Each event sets a fresh list. */
  cardFlights: Accessor<CardFlight[]>;
  /** The log and the point shown: the seat can be looked back through. */
  timeline: TableTimeline;
  /**
   * The game as the table shows it: the present, or the point the player
   * looked back to. Live choices still come from the present.
   */
  table: GameStateProjections;
  /** A move to replay on the board: the token slides and turns, then clears. */
  movePlayback: Accessor<MovePlayback | undefined>;
  /** The board finished (or gave up) the replay. */
  onMovePlaybackDone: () => void;
  /** Inspect a unit's move range without selecting it. */
  onMovePreview: (coordinate: Coordinate) => void;
  /** The pointer left the unit; its range is no longer shown. */
  onMovePreviewEnd: () => void;
} & PlayViewIntents;

/**
 * Solid wire-up for one seat.
 * Signals live here. The stream, the view memos, and the selection actions
 * are built beside this hook. The returned accessors are what the play page reads.
 * Public surface matches `@ports/play` presentation plus the intent callbacks.
 */
function useSeatPlaySession(
  gameId: Accessor<string>,
  side: Accessor<PlayerSide>,
): UseSeatPlaySessionResult {
  // Ports come from context once, here, and are closed over below.
  const core = useCore();
  const gameSeat = useGameSeat();
  const auth = useAuth();

  // The two core-store writers a snapshot or fold may use; the seat holds no
  // other way into the game state.
  const ingestPorts = {
    setSubscribedGame: core.setSubscribedGame,
    ingest: core.ingestGameState,
  };

  // What the table shows about its socket: status, fault, and motion from the last event.
  const stream = createTableStream();
  // The choice in flight. Its three parts change together, through named transitions.
  const submission = createSeatSubmission();
  // The socket's send function; the socket session reports it through two
  // named transitions.
  const seatSend = createSeatSend();
  // The staged draft. Its transitions are the only way it changes.
  const draft = createSeatDraft();
  // Signals this hook owns, each living as long as the seat's page. The
  // preview cell is written by the page's hover.
  // Nothing else may write them. The game state is the core store's, not ours.
  const [movePreviewCoordinate, setMovePreviewCoordinate] = createSignal<
    Coordinate | undefined
  >();
  // A seat snapshot carries no mode; 'mini' stands until the route supplies one.
  // TODO(misleading): the mode is only half of the key GameStateStore files the seat's state under, and nothing reads it back, so 'mini' is wrong for a standard game without anyone noticing. Settle whether a server seat belongs in the store built for the local engine at all, or the route supplies the mode.
  const [gameMode] = createSignal<GameModeName>('mini');

  // Legal options come from the rules snapshot for this side. The hook does not compute them.
  // TODO(composition): `core.game.state()` is the store's proxy and goes to the rules as it is, though DESIGN asks for one unwrap where a value leaves the store. See the TODO(composition) on `legalDestinationsForUnit`.
  const legalOptions = createMemo(() =>
    legalOptionsForSeat(core.game.state(), side()),
  );

  // Drop a staged draft when the options it belonged to are gone.
  bindSeatSelection({
    legalOptions,
    gameState: core.game.state,
    folds: stream.folds,
    draft,
    submission,
  });

  // Socket lifetime follows game id and side. Token refresh does not reconnect.
  watchSeatStream({
    gameId,
    side,
    gameMode,
    getAccessToken: auth.getAccessToken,
    connect: (connectArgs) => gameSeat.connect(connectArgs),
    gameState: core.game.state,
    ingestPorts,
    stream,
    submission,
    seatSend,
  });

  // The one way a choice leaves the seat; it reads the send function at the
  // moment of sending.
  const submit = (choice: PlayerChoiceEvent): void => {
    submitPlayerChoice(
      { submission, sendChoice: seatSend.send, gameState: core.game.state },
      choice,
    );
  };

  // Intents turn a click into the next SeatSelection, or into a player-choice event.
  const actions = createSeatPlayActions({
    submission,
    legalOptions,
    selection: draft.selection,
    draft,
    gameState: core.game.state,
    submit,
  });

  // The state on the table: the present, or the point the player looked back
  // to in the log. The choice owed and the staged draft stay with the present,
  // so looking back loses nothing; the table only shows the past.
  const shown = createMemo(() => stream.shownPast() ?? core.game.state());
  const live = (): boolean => stream.viewing() === undefined;
  const table = createGameStateProjections(shown);

  // Derived views. The board, hand, and rail read these. They do not rebuild
  // them. A past point owes no choice and shows no motion, so nothing on it
  // can be clicked or slides.
  const view = createSeatPlayViewMemos({
    legalOptions: () => (live() ? legalOptions() : undefined),
    selection: draft.selection,
    choicePending: submission.pending,
    choiceRejected: submission.rejection,
    lastAttempt: submission.lastAttempt,
    side,
    movePlayback: () => (live() ? stream.movePlayback() : undefined),
    gameState: shown,
    board: table.board,
    outcome: table.outcome,
    routedCount: () => table.routedUnits()?.length ?? 0,
    lostCommanders: () => table.lostCommanders() ?? [],
    movePreviewCoordinate,
  });

  // The seat's own army: the staged roster while it sets up, so a pick
  // shows at once, and the table's otherwise.
  const ownArmy = createMemo((): ArmyUnitTypeGroup[] =>
    view.showSetupStrip()
      ? view.setupUnitGroups().map((group) => armyGroupOfSetup(group))
      : table.reserve()[side()],
  );

  // What a screen reader hears when the table changes. The turn sentence
  // carries the open choice's title so a new choice in the same phase is heard.
  const announcement = createTableAnnouncementMemo({
    hasGame: core.game.hasGameState,
    roundNumber: core.game.roundNumber,
    phaseLabel: core.game.phaseLabel,
    outcome: core.game.outcome,
    fault: stream.fault,
    rejection: view.choiceRejectedMessage,
    turn: () =>
      seatTurnLine({
        pending: submission.pending(),
        choiceTitle: view.choicePresentation()?.title,
        waitHint: view.waitHint(),
      }),
  });

  // List buttons carry an id. The event they submit stays on the internal item.
  // What the player reads in place of the table until a game is on it, as a
  // watch does.
  const placeholder = createMemo((): string | undefined =>
    tablePlaceholder({
      hasGame: core.game.hasGameState(),
      fault: stream.fault(),
      status: stream.status(),
    }),
  );

  const onChoiceItem = (id: string): void => {
    const item = view.choiceItemsInternal().find((entry) => entry.id === id);

    // A fair absence: a button's id can outlive its list for one render when
    // the choice changes, and the click is then simply stale.
    if (item !== undefined) {
      actions.onChoiceItem(item);
    }
  };

  const onSelectSetupUnitType = (typeId: string): void => {
    // The strip names a unit type; the next unplaced unit of that type is the
    // one picked.
    const pick = view.setupUnitPicks().get(typeId);

    // A fair absence: a type with no unit left to place is a click on a spent
    // group.
    if (pick !== undefined) {
      actions.onSelectSetupUnit(pick);
    }
  };

  // A rail category button sends back the support kind it shows; the action
  // keeps it only if the rules listed it.
  const onSelectSupportCategory = (unitSupport: UnitSupport): void => {
    actions.onSelectAssignUnitSupportCard({ unitSupport });
  };

  // A hand click means a different thing under each choice, so it is routed by
  // the choice owed.
  const onHandCardActivate = (cardId: string): void => {
    activateHandCard({
      cardId,
      options: legalOptions(),
      state: core.game.state(),
      side: side(),
      onToggleRoutCard: actions.onToggleRoutCard,
      onSelectAssignUnitSupportCard: actions.onSelectAssignUnitSupportCard,
      onChooseCardId: actions.onChooseCardId,
    });
  };

  // The page reads accessors and calls intents; no setter leaves this hook.
  return {
    connectionStatus: stream.status,
    placeholder,
    announcement,
    choiceRejectedMessage: view.choiceRejectedMessage,
    streamFaultMessage: stream.fault,
    choicePending: submission.pending,
    canRetry: view.canRetry,
    canUndo: view.canUndo,
    choicePresentation: view.choicePresentation,
    boardCells: view.boardCells,
    ownArmy,
    showSetupStrip: view.showSetupStrip,
    handCards: view.handCards,
    remainingCommandsView: view.remainingCommandsView,
    waitHint: view.waitHint,
    pressure: view.pressure,
    // The cards on the table are the point shown's, as the board is.
    playCardSlots: table.playCardSlots,
    cardEconomy: table.cardEconomy,
    combatContext: view.combatContext,
    selection: draft.selection,
    // Motion belongs to the present: a past point shows still.
    movePlayback: () => (live() ? stream.movePlayback() : undefined),
    cardFlights: () => (live() ? stream.cardFlights() : []),
    timeline: { log: stream.log, viewing: stream.viewing, view: stream.view },
    table,
    onMovePlaybackDone: stream.playbackDone,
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
    onToggleBringCommander: actions.onToggleBringCommander,
    onConfirmAssignUnitSupport: actions.onConfirmAssignUnitSupport,
    onSelectSupportCategory,
    onHandCardActivate,
    onUndo: actions.onUndo,
    onResetSelection: actions.onResetSelection,
    onRetryLastChoice: actions.onRetryLastChoice,
    clearRejection: actions.clearRejection,
  };
}

export {
  type BoardCellView,
  type UseSeatPlaySessionResult,
  useSeatPlaySession,
};
