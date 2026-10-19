import type {
  Board,
  FailValidationResult,
  GameState,
  LegalPlayerChoiceOptions,
  PlayerChoiceEvent,
  PlayerSide,
  UnitInstance,
} from '@classicalmoser/prevail-rules/domain';
import type { GameOutcome, PhaseSummary } from '@application/gameState';
import type {
  PlayBoardCellView,
  PlayChoicePresentation,
  PlayHandCardView,
  PlayRemainingCommandsView,
  PlaySetupUnitGroup,
} from '@ports';
import { createMemo } from 'solid-js';
import type { Accessor } from 'solid-js';
import { cardEconomyFromState } from './cardEconomyFromState';
import type { CardEconomyView } from './cardEconomyFromState';
import { combatContextFromState } from './combatContextFromState';
import type { CombatContextView } from './combatContextFromState';
import { formatPressureChip } from './formatPressureChip';
import { waitHint } from './hints';
import { presentPlayChoice } from './presentPlayChoice';
import { movePreviewCoordinates } from './movePreviewCoordinates';
import { projectPlayBoardCells } from './playBoardProjection';
import { legalDestinationsForUnit } from './selection/phases/move/legalDestinationsForUnit';
import {
  formatCommandLabel,
  issuedCommandsFromState,
  playCardSlotsFromState,
  remainingCommandsBySide,
} from './playVisibility';
import type { IssuedCommandView, PlayCardSlotView } from './playVisibility';
import { setupUnitsByType } from './setupUnitsByType';
import type { SetupUnitTypeGroup } from './setupUnitsByType';
import {
  canConfirmAssignUnitSupport,
  canConfirmIssueCommand,
  canConfirmPerformRangedAttack,
  choiceListItems,
  commitRefuseEvent,
  computeHighlights,
  handCardsFromState,
  hasStagedUndo,
  isCommitChoiceType,
  issueCommandLabels,
} from './selection';
import type { ChoiceListItem, SeatSelection } from './selection';

export function createSeatPlayViewMemos(args: {
  legalOptions: Accessor<LegalPlayerChoiceOptions | undefined>;
  selection: Accessor<SeatSelection>;
  choicePending: Accessor<boolean>;
  choiceRejected: Accessor<FailValidationResult | undefined>;
  lastAttempt: Accessor<PlayerChoiceEvent | undefined>;
  side: Accessor<PlayerSide>;
  readGameState: () => GameState | undefined;
  board: Accessor<Board | undefined>;
  phaseSummary: Accessor<PhaseSummary | undefined>;
  outcome: Accessor<GameOutcome>;
  routedCount: Accessor<number>;
  lostCommanders: Accessor<readonly PlayerSide[]>;
  /** Unit under the pointer during a move choice. Empty when the pointer has left. */
  movePreviewCoordinate: Accessor<string | undefined>;
}): {
  boardCells: Accessor<Readonly<Partial<Record<string, PlayBoardCellView>>>>;
  choicePresentation: Accessor<PlayChoicePresentation | undefined>;
  /** Internal list items with domain events for intent lookup. */
  choiceItemsInternal: Accessor<ChoiceListItem[]>;
  setupUnitGroups: Accessor<PlaySetupUnitGroup[]>;
  /** Application-only: next UnitInstance pick per type id. */
  setupUnitPicks: Accessor<ReadonlyMap<string, UnitInstance>>;
  handCards: Accessor<PlayHandCardView[]>;
  showSetupStrip: Accessor<boolean>;
  remainingCommandsView: Accessor<PlayRemainingCommandsView>;
  waitHint: Accessor<string | undefined>;
  pressure: Accessor<string | undefined>;
  canRefuseCommit: Accessor<boolean>;
  canDoneIssuing: Accessor<boolean>;
  canConfirmIssue: Accessor<boolean>;
  canConfirmPerformRanged: Accessor<boolean>;
  canConfirmAssignUnitSupport: Accessor<boolean>;
  canUndo: Accessor<boolean>;
  canRetry: Accessor<boolean>;
  playCardSlots: Accessor<{
    you: PlayCardSlotView;
    opponent: PlayCardSlotView;
  }>;
  issuedCommands: Accessor<IssuedCommandView[]>;
  cardEconomy: Accessor<CardEconomyView>;
  combatContext: Accessor<CombatContextView | undefined>;
  choiceRejectedMessage: Accessor<string | undefined>;
} {
  const highlights = createMemo(() =>
    computeHighlights(
      args.legalOptions(),
      args.selection(),
      args.readGameState(),
    ),
  );
  const movePreview = createMemo((): ReadonlySet<string> => {
    const options = args.legalOptions();
    const hovered = args.movePreviewCoordinate();
    if (options === undefined || options.choiceType !== 'moveUnit') {
      const none = new Set<string>();
      return none;
    }
    const state = args.readGameState();
    if (state === undefined || hovered === undefined) {
      const none = new Set<string>();
      return none;
    }
    const unit = options.moveUnits.units.find(
      (entry) => entry.placement.coordinate === hovered,
    );
    if (unit === undefined) {
      const none = new Set<string>();
      return none;
    }
    const selection = args.selection();
    const selectedCoordinate =
      selection.kind === 'moveUnit'
        ? selection.unit?.placement.coordinate
        : undefined;
    const destinations = legalDestinationsForUnit(unit, state).map(
      (placement) => placement.coordinate,
    );
    const coordinates = movePreviewCoordinates({
      hoveredCoordinate: hovered,
      selectedCoordinate,
      destinations,
    });
    const preview = new Set(coordinates);
    return preview;
  });
  const boardCells = createMemo(() =>
    projectPlayBoardCells({
      board: args.board(),
      highlights: highlights(),
      selection: args.selection(),
      previewCoordinates: movePreview(),
    }),
  );
  const choiceItemsInternal = createMemo(() => {
    const options = args.legalOptions();
    if (
      options !== undefined &&
      (options.choiceType === 'chooseCard' ||
        options.choiceType === 'chooseRoutDiscard' ||
        isCommitChoiceType(options.choiceType))
    ) {
      return [];
    }
    return choiceListItems(options, args.readGameState()?.boardState);
  });
  const cardEconomy = createMemo(() =>
    cardEconomyFromState(args.readGameState(), args.side()),
  );
  const combatContext = createMemo(() =>
    combatContextFromState(args.readGameState()),
  );
  const issueCommands = createMemo(() =>
    issueCommandLabels(args.legalOptions()),
  );
  const canRefuseCommit = createMemo(
    () =>
      commitRefuseEvent(args.legalOptions()) !== undefined &&
      !args.choicePending(),
  );
  const canDoneIssuing = createMemo(() => {
    const options = args.legalOptions();
    if (options === undefined || args.choicePending()) {
      return false;
    }
    if (options.choiceType === 'doneIssuingCommands') {
      return true;
    }
    return options.choiceType === 'issueCommand' && options.canDoneIssuing;
  });
  const canConfirmIssue = createMemo(
    () => canConfirmIssueCommand(args.selection()) && !args.choicePending(),
  );
  const canConfirmPerformRanged = createMemo(
    () =>
      canConfirmPerformRangedAttack(args.selection()) && !args.choicePending(),
  );
  const canConfirmAssignSupport = createMemo(
    () =>
      canConfirmAssignUnitSupport(args.selection(), args.legalOptions()) &&
      !args.choicePending(),
  );
  const canUndo = createMemo(
    () => hasStagedUndo(args.selection()) && !args.choicePending(),
  );
  const canRetry = createMemo(
    () =>
      args.lastAttempt() !== undefined &&
      !args.choicePending() &&
      (args.choiceRejected() !== undefined ||
        args.legalOptions() !== undefined),
  );
  const setupUnits = createMemo((): UnitInstance[] => {
    const options = args.legalOptions();
    if (options === undefined || options.choiceType !== 'setupUnits') {
      return [];
    }
    return [...options.setupUnits.units];
  });
  const placedSetupUnits = createMemo((): UnitInstance[] => {
    const sel = args.selection();
    if (sel.kind !== 'setup') {
      return [];
    }
    return sel.placements.map((placement) => placement.unit);
  });
  const setupGroupsInternal = createMemo((): SetupUnitTypeGroup[] =>
    setupUnitsByType(setupUnits(), placedSetupUnits()),
  );
  const setupUnitPicks = createMemo(() => {
    const picks = new Map<string, UnitInstance>();
    for (const group of setupGroupsInternal()) {
      picks.set(group.typeId, group.pick);
    }
    return picks;
  });
  const setupUnitGroups = createMemo((): PlaySetupUnitGroup[] => {
    const sel = args.selection();
    return setupGroupsInternal().map((group) => {
      const selected =
        sel.kind === 'setup' && sel.selectedUnit?.unitType.id === group.typeId;
      const view: PlaySetupUnitGroup = {
        unitType: group.pick.unitType,
        remaining: group.remaining,
        total: group.total,
        countLabel: group.countLabel,
        selectLabel: group.selectLabel,
        selected,
      };
      return view;
    });
  });
  const showSetupStrip = createMemo(() => setupUnitGroups().length > 0);
  const handCards = createMemo((): PlayHandCardView[] => {
    const cards = handCardsFromState(args.readGameState(), args.side());
    const cardIds = highlights().cardIds;
    return cards.map((card) => {
      const marked = cardIds[card.id];
      const highlight = marked === undefined ? 'none' : marked;
      const view: PlayHandCardView = {
        card,
        highlight,
      };
      return view;
    });
  });
  const playCardSlots = createMemo(() =>
    playCardSlotsFromState(args.readGameState(), args.side()),
  );
  const issuedCommands = createMemo(() =>
    issuedCommandsFromState(args.readGameState()),
  );
  const remainingBySide = createMemo(() =>
    remainingCommandsBySide(args.readGameState()),
  );
  const remainingCommandsView = createMemo((): PlayRemainingCommandsView => {
    const human = args.side();
    const opponent = human === 'white' ? 'black' : 'white';
    const remaining = remainingBySide();
    const yours = remaining?.[human] ?? [];
    const theirs = remaining?.[opponent] ?? [];
    const you = yours.map((command, index) => {
      const option = {
        command,
        index,
        label: formatCommandLabel(command),
        selected: false,
      };
      return option;
    });
    const opponentCommands = theirs.map((command) => {
      const entry = {
        command,
        label: formatCommandLabel(command),
      };
      return entry;
    });
    const view: PlayRemainingCommandsView = {
      you,
      opponent: opponentCommands,
      canSelect: false,
    };
    return view;
  });
  const choicePresentation = createMemo(() =>
    presentPlayChoice({
      legalOptions: args.legalOptions(),
      selection: args.selection(),
      choicePending: args.choicePending(),
      canUndo: canUndo(),
      canRefuseCommit: canRefuseCommit(),
      canConfirmIssue: canConfirmIssue(),
      canDoneIssuing: canDoneIssuing(),
      canConfirmPerformRanged: canConfirmPerformRanged(),
      canConfirmAssignUnitSupport: canConfirmAssignSupport(),
      choiceItems: choiceItemsInternal(),
      issueCommands: issueCommands(),
      combatContext: combatContext(),
      hasSetupUnits: setupUnits().length > 0,
    }),
  );
  const waitHintText = createMemo(() =>
    waitHint({
      options: args.legalOptions(),
      side: args.side(),
      phaseSummary: args.phaseSummary(),
      remaining: remainingBySide(),
      playCardSlots: playCardSlots(),
      outcome: args.outcome(),
    }),
  );
  const pressure = createMemo(() =>
    formatPressureChip({
      routedCount: args.routedCount(),
      lostCommanders: args.lostCommanders(),
    }),
  );
  const choiceRejectedMessage = createMemo(() => {
    const rejection = args.choiceRejected();
    if (rejection === undefined) {
      return;
    }
    const message = rejection.errorReason;
    return message;
  });

  return {
    boardCells,
    choicePresentation,
    choiceItemsInternal,
    setupUnitGroups,
    setupUnitPicks,
    handCards,
    showSetupStrip,
    remainingCommandsView,
    waitHint: waitHintText,
    pressure,
    canRefuseCommit,
    canDoneIssuing,
    canConfirmIssue,
    canConfirmPerformRanged,
    canConfirmAssignUnitSupport: canConfirmAssignSupport,
    canUndo,
    canRetry,
    playCardSlots,
    issuedCommands,
    cardEconomy,
    combatContext,
    choiceRejectedMessage,
  };
}
