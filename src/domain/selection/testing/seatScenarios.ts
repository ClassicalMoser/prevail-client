import {
  addCommanderToBoard,
  applyEvent,
  getLegalPlayerChoiceOptions,
  getSingleUnitWithPlacementAtCoordinate,
  updatePhaseState,
} from '@classicalmoser/prevail-rules/domain';
import type {
  AuthoritativeGameState,
  CommandCard,
  CommandSize,
  Coordinate,
  GameState,
  LegalPlayerChoiceOptions,
  LegalPlayerChoiceOptionsFor,
  PlayerChoiceType,
  UnitWithPlacement,
} from '@classicalmoser/prevail-rules/domain';
import { tempCommandCards } from '@classicalmoser/prevail-rules/sampleValues';
import {
  applyEffectsUntilChoice,
  createCleanupPhaseState,
  createPlayableGame,
  createResolveMeleePhaseState,
  createRallyResolutionState,
  createTestCard,
  createTestUnit,
  readyToAimShot,
  readyToWriteMove,
  replaceBoard,
  resolvingMoveOrder,
  resolvingShootOrder,
} from '@classicalmoser/prevail-rules/testing';

/**
 * Real legal options for the seat's specs: each scenario plays the rules
 * package's own engines to the point where a choice is owed, then asks
 * `getLegalPlayerChoiceOptions` what is legal. A spec imports one of these and
 * never writes the options by hand. Imported only by specs.
 */

/** A scenario: the game where the choice is owed, and what is legal there. */
interface Scenario<T extends PlayerChoiceType> {
  state: AuthoritativeGameState;
  options: LegalPlayerChoiceOptionsFor<T>;
}

// Plays the game's own effects until a player must decide, then reads the
// legal options the rules give for that choice.
function owedOptions(state: AuthoritativeGameState): {
  state: AuthoritativeGameState;
  options: LegalPlayerChoiceOptions;
} {
  const reached = applyEffectsUntilChoice(state);
  const options = getLegalPlayerChoiceOptions(reached.state);
  if (options === null) {
    throw new Error('The scenario reached no choice');
  }
  return { state: reached.state, options };
}

// The unit standing on a coordinate of the scenario's board.
function unitAt(
  state: GameState,
  coordinate: 'E-5' | 'E-7' | 'F-5',
): UnitWithPlacement {
  return getSingleUnitWithPlacementAtCoordinate(state.boardState, coordinate);
}

/**
 * White, holding initiative, owes the deployment of two units it has in
 * reserve (§3.5).
 */
function setupScenario(): Scenario<'setupUnits'> {
  const game = createPlayableGame(
    [
      { coord: 'A-1', facing: 'south', player: 'white' },
      { coord: 'I-9', facing: 'north', player: 'black' },
    ],
    { initiative: 'white' },
  );
  // Two white units wait in reserve; the rules list them as the units to place.
  const reserved = {
    ...game,
    reservedUnits: [
      createTestUnit('white', { instanceNumber: 1 }),
      createTestUnit('white', { instanceNumber: 2 }),
    ],
  };
  const owed = owedOptions(reserved);
  if (owed.options.choiceType !== 'setupUnits') {
    throw new Error('Expected setup');
  }
  return { state: owed.state, options: owed.options };
}

// The cards sharing a card's initiative, so a tie leaves the initiative with
// black, who holds it, and black issues first.
function peersOf(card: CommandCard): CommandCard[] {
  return tempCommandCards.filter(
    (other) => other.initiative === card.initiative && other.id !== card.id,
  );
}

// Black holds an unrestricted Move order of the given size and initiative;
// its units stand on the given spaces and its commander on E-5. White's unit
// and commander are far off on A-1.
function blackIssuingGame(
  size: CommandSize,
  blackUnits: readonly Coordinate[],
): AuthoritativeGameState {
  // An order of that size with no restriction, found by what it does, is
  // black's card. Each hand holds extra cards of its initiative so playing
  // one does not empty it (§11.1), so the order needs five such peers. A
  // units order is one with a printed range, so that a unit can stand
  // outside it (§4.3.4); a lines order need not be.
  const order = tempCommandCards.find(
    (card) =>
      card.command.size === size &&
      card.command.type === 'movement' &&
      card.command.restrictions.restrictionType === 'none' &&
      (size === 'lines' ||
        card.command.restrictions.inspirationRangeRestriction > 0) &&
      peersOf(card).length >= 5,
  );
  if (order === undefined) {
    throw new Error(`The catalog has no unrestricted ${size} order`);
  }
  const sameInitiative = peersOf(order);
  const game = createPlayableGame(
    [
      ...blackUnits.map((coord) => ({
        coord,
        facing: 'north' as const,
        player: 'black' as const,
      })),
      { coord: 'A-1', facing: 'south', player: 'white' },
    ],
    {
      initiative: 'black',
      hands: {
        black: [order, ...sameInitiative.slice(0, 2)],
        white: sameInitiative.slice(2, 5),
      },
    },
  );
  // Each side's commander stands on the board, or the rules owe it no move.
  return replaceBoard(
    game,
    addCommanderToBoard(
      addCommanderToBoard(game.boardState, 'black', 'E-5'),
      'white',
      'A-1',
    ),
  );
}

// Plays card choices and commander moves until a player owes `wanted`. Each
// card is the first the rules list; each commander stays where it stands.
function playUntilOwed(
  start: AuthoritativeGameState,
  wanted: PlayerChoiceType,
): { state: AuthoritativeGameState; options: LegalPlayerChoiceOptions } {
  let state = start;
  for (let step = 0; step < 8; step += 1) {
    const owed = owedOptions(state);
    state = owed.state;
    const options = owed.options;
    if (options.choiceType === wanted) {
      return { state, options };
    }
    if (options.choiceType === 'chooseCard') {
      const first = options.events[0];
      if (first === undefined) {
        throw new Error('No card to choose');
      }
      state = applyEvent(first, state);
    } else if (options.choiceType === 'moveCommander') {
      state = applyEvent(
        {
          eventType: 'playerChoice',
          choiceType: 'moveCommander',
          player: options.playerSource,
          to: options.startingCoordinate,
        },
        state,
      );
    } else {
      throw new Error(`Unexpected choice ${options.choiceType}`);
    }
  }
  throw new Error(`Nobody owed ${wanted}`);
}

/** Both players owe the card they play this round (§4.1). */
function chooseCardScenario(): Scenario<'chooseCard'> {
  const owed = playUntilOwed(
    blackIssuingGame('units', ['E-5', 'E-7']),
    'chooseCard',
  );
  if (owed.options.choiceType !== 'chooseCard') {
    throw new Error('Expected chooseCard');
  }
  return { state: owed.state, options: owed.options };
}

/** Black, with its commander on E-5, owes the commander's move (§4.2). */
function moveCommanderScenario(): Scenario<'moveCommander'> {
  const owed = playUntilOwed(
    blackIssuingGame('units', ['E-5', 'E-7']),
    'moveCommander',
  );
  if (owed.options.choiceType !== 'moveCommander') {
    throw new Error('Expected moveCommander');
  }
  return { state: owed.state, options: owed.options };
}

/**
 * Black has played a units Move order and moved its commander; it owes the
 * order's units (§4.3.2). The order reaches three spaces from the commander
 * on E-5, so the unit on E-9, four spaces off, is outside it.
 */
function issueCommandScenario(): Scenario<'issueCommands'> {
  const owed = playUntilOwed(
    blackIssuingGame('units', ['E-5', 'E-9']),
    'issueCommands',
  );
  if (owed.options.choiceType !== 'issueCommands') {
    throw new Error('Expected issueCommands');
  }
  return { state: owed.state, options: owed.options };
}

/**
 * Black has played a lines Move order and moved its commander; its units
 * stand side by side on E-5 and E-6, and it owes the order's lines (§4.3.3).
 */
function issueLinesScenario(): Scenario<'issueCommands'> {
  const owed = playUntilOwed(
    blackIssuingGame('lines', ['E-5', 'E-6']),
    'issueCommands',
  );
  if (owed.options.choiceType !== 'issueCommands') {
    throw new Error('Expected issueCommands');
  }
  return { state: owed.state, options: owed.options };
}

// Black's Speed-2 units on E-5 and E-7, white far off so both armies stay.
function blackMoveOrderGame(): AuthoritativeGameState {
  const game = createPlayableGame(
    [
      { coord: 'E-5', facing: 'north', player: 'black', speed: 2 },
      { coord: 'E-7', facing: 'north', player: 'black', speed: 2 },
      { coord: 'A-1', facing: 'south', player: 'white' },
    ],
    {
      initiative: 'black',
      // Black holds a card that adds Speed, one that adds Flexibility and one
      // that does neither, so two of the three may be committed for a move.
      hands: {
        black: [
          createTestCard({ name: 'Swift', modifiers: ['speed'] }),
          createTestCard({ name: 'Supple', modifiers: ['flexibility'] }),
          createTestCard({ name: 'Steadfast', modifiers: ['defense'] }),
        ],
      },
    },
  );
  return resolvingMoveOrder(game, [
    unitAt(game, 'E-5').unit,
    unitAt(game, 'E-7').unit,
  ]);
}

/** Black carrying out a Move order for two units, owing the unit to move. */
function chooseMovingUnitScenario(): Scenario<'chooseMovingUnit'> {
  const owed = owedOptions(blackMoveOrderGame());
  if (owed.options.choiceType !== 'chooseMovingUnit') {
    throw new Error('Expected chooseMovingUnit');
  }
  return { state: owed.state, options: owed.options };
}

/** Black has named its unit on E-5 to move; it owes the card it commits, or none (§8). */
function commitToMovementScenario(): Scenario<'commitToMovement'> {
  const order = blackMoveOrderGame();
  // Black's named unit is the one the rules list as ready to move.
  const named = applyEvent(
    {
      eventType: 'playerChoice',
      choiceType: 'chooseMovingUnit',
      player: 'black',
      unit: unitAt(order, 'E-5').unit,
    },
    order,
  );
  const owed = owedOptions(named);
  if (owed.options.choiceType !== 'commitToMovement') {
    throw new Error('Expected commitToMovement');
  }
  return { state: owed.state, options: owed.options };
}

/**
 * Black has stepped into the back of white's Morale-2 unit on E-5, which routs
 * at once; white, holding five cards, owes two of them to pay it (§9.3.2).
 */
function routDiscardScenario(): Scenario<'chooseRoutDiscard'> {
  const game = createPlayableGame(
    [
      { coord: 'F-5', facing: 'north', player: 'black' },
      { coord: 'E-5', facing: 'north', morale: 2, player: 'white' },
      // White keeps a second unit far off, so it still has an army after the
      // rout.
      { coord: 'A-1', facing: 'south', player: 'white' },
    ],
    { hands: { white: 5 }, initiative: 'black' },
  );
  const attacker = unitAt(game, 'F-5');
  const ready = readyToWriteMove(
    resolvingMoveOrder(game, [attacker.unit]),
    attacker,
    'none',
  );
  // One step north lands on the back of white's unit (§6.3.3).
  const moved = applyEvent(
    {
      eventType: 'playerChoice',
      choiceType: 'moveUnit',
      player: 'black',
      path: ['step'],
      moveCommander: false,
    },
    ready,
  );
  const owed = owedOptions(moved);
  if (owed.options.choiceType !== 'chooseRoutDiscard') {
    throw new Error('Expected chooseRoutDiscard');
  }
  return { state: owed.state, options: owed.options };
}

// Black's slower unit marches two steps north from G-5 into the front of
// white's faster unit on E-5, which has open ground behind it. White is asked
// for a commitment first, and declines it.
function whiteFacingFrontEngagement(
  behindWhite: 'open' | 'blocked',
): AuthoritativeGameState {
  const game = createPlayableGame(
    [
      { coord: 'G-5', facing: 'north', player: 'black', speed: 2 },
      { coord: 'E-5', facing: 'south', player: 'white', speed: 3 },
      { coord: 'I-1', facing: 'north', instanceNumber: 2, player: 'black' },
      { coord: 'A-9', facing: 'south', instanceNumber: 2, player: 'white' },
      // A black unit on D-5 stands with its back to white's: it bars the
      // straight step back (§9.1.7) and leaves two equal retreats, a turn
      // either way and a step.
      ...(behindWhite === 'blocked'
        ? [
            {
              coord: 'D-5',
              facing: 'north',
              instanceNumber: 3,
              player: 'black',
            } as const,
          ]
        : []),
    ],
    { initiative: 'black' },
  );
  const attacker = getSingleUnitWithPlacementAtCoordinate(
    game.boardState,
    'G-5',
  );
  const ready = readyToWriteMove(
    resolvingMoveOrder(game, [attacker.unit]),
    attacker,
    'none',
  );
  const moved = applyEvent(
    {
      eventType: 'playerChoice',
      choiceType: 'moveUnit',
      player: 'black',
      path: ['step', 'step'],
      moveCommander: false,
    },
    ready,
  );
  const engaging = applyEffectsUntilChoice(moved).state;
  return applyEvent(
    {
      eventType: 'playerChoice',
      choiceType: 'commitToMovement',
      player: 'white',
      committedCard: 'none',
    },
    engaging,
  );
}

/** White's defender, faster than the attacker and with room behind it, is asked whether to fall back (§6.3.2). */
function chooseWhetherToRetreatScenario(): Scenario<'chooseWhetherToRetreat'> {
  const owed = owedOptions(whiteFacingFrontEngagement('open'));
  if (owed.options.choiceType !== 'chooseWhetherToRetreat') {
    throw new Error('Expected chooseWhetherToRetreat');
  }
  return { state: owed.state, options: owed.options };
}

/** White has chosen to fall back and owes the retreat itself (§9.1.3). */
function chooseRetreatOptionScenario(): Scenario<'chooseRetreatOption'> {
  const asked = owedOptions(whiteFacingFrontEngagement('blocked'));
  if (asked.options.choiceType !== 'chooseWhetherToRetreat') {
    throw new Error('Expected chooseWhetherToRetreat');
  }
  const retreat = asked.options.events.find((event) => event.choosesToRetreat);
  if (retreat === undefined) {
    throw new Error('Retreating was not offered');
  }
  const owed = owedOptions(applyEvent(retreat, asked.state));
  if (owed.options.choiceType !== 'chooseRetreatOption') {
    throw new Error(
      `Expected chooseRetreatOption, got ${owed.options.choiceType}`,
    );
  }
  return { state: owed.state, options: owed.options };
}

/**
 * White has rallied and owes the unit support its hand pays for (§10.4): two
 * cards of one generic support each, for three white units on E-5, E-6 and
 * E-7, so one unit must go without.
 */
function assignUnitSupportScenario(): Scenario<'assignUnitSupport'> {
  const game = createPlayableGame(
    [
      { coord: 'E-5', facing: 'south', player: 'white' },
      { coord: 'E-6', facing: 'south', player: 'white' },
      { coord: 'E-7', facing: 'south', player: 'white' },
      { coord: 'A-1', facing: 'north', player: 'black' },
    ],
    {
      initiative: 'white',
      hands: {
        white: [
          createTestCard({ unitSupport: { supportType: 'generic', count: 1 } }),
          createTestCard({ unitSupport: { supportType: 'generic', count: 1 } }),
        ],
      },
    },
  );
  // Cleanup, the first player's rally resolved and its support still pending.
  const rallied = updatePhaseState(
    game,
    createCleanupPhaseState({
      firstPlayerRallyResolutionState: createRallyResolutionState({
        completed: false,
        playerRallied: true,
        rallyResolved: true,
        unitsLostSupport: 'pending',
      }),
      step: 'firstPlayerResolveRally',
    }),
  );
  const owed = owedOptions(rallied);
  if (owed.options.choiceType !== 'assignUnitSupport') {
    throw new Error(
      `Expected assignUnitSupport, got ${owed.options.choiceType}`,
    );
  }
  return { state: owed.state, options: owed.options };
}

// White holds initiative with two melees to fight, on E-5 and G-5, each a
// white unit facing a black one. White chooses which is fought first (§4.4.1).
function meleeResolutionScenario(): Scenario<'chooseMeleeResolution'> {
  const game = createPlayableGame(
    [
      { coord: 'E-5', facing: 'north', player: 'white' },
      { coord: 'E-5', facing: 'south', player: 'black' },
      { coord: 'G-5', facing: 'north', player: 'white' },
      { coord: 'G-5', facing: 'south', player: 'black' },
    ],
    { initiative: 'white' },
  );
  const fighting = updatePhaseState(
    game,
    createResolveMeleePhaseState(game, {
      step: 'resolveMelee',
      currentMeleeResolutionState: 'pending',
      remainingEngagements: ['E-5', 'G-5'],
    }),
  );
  const owed = owedOptions(fighting);
  if (owed.options.choiceType !== 'chooseMeleeResolution') {
    throw new Error(
      `Expected chooseMeleeResolution, got ${owed.options.choiceType}`,
    );
  }
  return { state: owed.state, options: owed.options };
}

// Cleanup, with the first player to choose whether to rally (§4.5.2).
function rallyScenario(): Scenario<'chooseRally'> {
  const game = createPlayableGame(
    [
      { coord: 'E-5', facing: 'south', player: 'white' },
      { coord: 'A-1', facing: 'north', player: 'black' },
    ],
    { initiative: 'white', hands: { white: 3, black: 3 } },
  );
  const cleanup = updatePhaseState(
    game,
    createCleanupPhaseState({ step: 'firstPlayerChooseRally' }),
  );
  const owed = owedOptions(cleanup);
  if (owed.options.choiceType !== 'chooseRally') {
    throw new Error(`Expected chooseRally, got ${owed.options.choiceType}`);
  }
  return { state: owed.state, options: owed.options };
}

/** The first two cards white may discard for the rout, as the rules listed them. */
function routDiscardCardIds(
  options: LegalPlayerChoiceOptionsFor<'chooseRoutDiscard'>,
): { first: string; second: string } {
  const [first, second] = options.routDiscard.cardIds;
  if (first === undefined || second === undefined) {
    throw new Error('The rout lists fewer than two cards');
  }
  return { first, second };
}

/** Black's unit on E-5 named for the move, no card committed; the path is owed. */
function moveUnitScenario(): Scenario<'moveUnit'> {
  const order = blackMoveOrderGame();
  const ready = readyToWriteMove(order, unitAt(order, 'E-5'), 'none');
  const owed = owedOptions(ready);
  if (owed.options.choiceType !== 'moveUnit') {
    throw new Error('Expected moveUnit');
  }
  return { state: owed.state, options: owed.options };
}

// Black's Range-2 units on E-5 and E-7; white units on C-7 and C-5 within range.
function blackShootOrderGame(): AuthoritativeGameState {
  const game = createPlayableGame(
    [
      { coord: 'E-5', facing: 'north', player: 'black', range: 2 },
      { coord: 'E-7', facing: 'north', player: 'black', range: 2 },
      { coord: 'C-7', facing: 'south', player: 'white' },
    ],
    { initiative: 'black' },
  );
  return resolvingShootOrder(game, [
    unitAt(game, 'E-5').unit,
    unitAt(game, 'E-7').unit,
  ]);
}

/** Black carrying out a Shoot order for two units, owing the shooter. */
function chooseShooterScenario(): Scenario<'chooseShooter'> {
  const owed = owedOptions(blackShootOrderGame());
  if (owed.options.choiceType !== 'chooseShooter') {
    throw new Error('Expected chooseShooter');
  }
  return { state: owed.state, options: owed.options };
}

/** Black's unit on E-5 named as shooter, no card committed; the target is owed. */
function performRangedAttackScenario(): Scenario<'performRangedAttack'> {
  const order = blackShootOrderGame();
  const ready = readyToAimShot(order, unitAt(order, 'E-5'), 'none');
  const owed = owedOptions(ready);
  if (owed.options.choiceType !== 'performRangedAttack') {
    throw new Error('Expected performRangedAttack');
  }
  return { state: owed.state, options: owed.options };
}

export {
  assignUnitSupportScenario,
  chooseCardScenario,
  chooseMovingUnitScenario,
  chooseRetreatOptionScenario,
  chooseShooterScenario,
  chooseWhetherToRetreatScenario,
  commitToMovementScenario,
  issueCommandScenario,
  issueLinesScenario,
  meleeResolutionScenario,
  moveCommanderScenario,
  moveUnitScenario,
  performRangedAttackScenario,
  rallyScenario,
  routDiscardCardIds,
  routDiscardScenario,
  setupScenario,
  type Scenario,
};
