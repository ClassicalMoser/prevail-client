import type {
  AttackResult,
  CommandAllocation,
  CommandCard,
  GameEffectEvent,
  MoveDelta,
  PlayerSide,
  ProjectedEvent,
  ProjectedPlayerChoiceEvent,
  UnitInstance,
} from '@classicalmoser/prevail-rules/domain';
import {
  playerSideLabel,
  unitFacingLabel,
  unitInstanceLabel,
} from '@gameState';

/** One line of the game log: what happened, and whose doing it was. */
interface EventLogLine {
  /** The side that made the choice, or none for what the rules did. */
  side: PlayerSide | undefined;
  /** What happened, in words. */
  text: string;
}

// "1 space", "3 spaces": how far a path went, counting its steps.
function stepsLabel(path: readonly MoveDelta[]): string {
  const steps = path.filter((delta) => delta === 'step').length;

  // The count agrees with its noun.
  return steps === 1 ? '1 space' : `${steps} spaces`;
}

// A unit as `actor` would say it: their own by its type alone, the enemy's
// with its side.
function unitName(unit: UnitInstance, actor: PlayerSide | undefined): string {
  return unit.playerSide === actor
    ? unit.unitType.name
    : unitInstanceLabel(unit);
}

// Phrases as a sentence lists them: "A", "A and B", "A, B and C".
function listLabel(phrases: readonly string[]): string {
  if (phrases.length <= 1) {
    return phrases.join('');
  }
  return `${phrases.slice(0, -1).join(', ')} and ${phrases.at(-1) ?? ''}`;
}

// Several units as a sentence lists them, a name given once with its count:
// "Manipular Legion ×6 and Velites".
function unitsLabel(
  units: readonly UnitInstance[],
  actor: PlayerSide | undefined,
): string {
  const counts = new Map<string, number>();
  for (const unit of units) {
    const name = unitName(unit, actor);
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  const names = [...counts].map(([name, count]) =>
    count === 1 ? name : `${name} ×${count}`,
  );

  // The names, as a sentence lists them.
  return listLabel(names);
}

// The orders a player gave, as the allocation names them: the units of a
// units order, or each line of a lines order (§4.3.2, §4.3.3).
function allocationLabel(
  allocation: CommandAllocation,
  actor: PlayerSide,
): string {
  if (allocation.allocationType === 'units') {
    // Ordering no unit declines the order (§4.3.2).
    return allocation.units.length === 0
      ? 'issued no orders'
      : `ordered ${unitsLabel(allocation.units, actor)}`;
  }

  // Ordering no line forfeits the whole command (§4.3.3).
  if (allocation.lines.length === 0) {
    return 'issued no orders';
  }
  const lines = allocation.lines.map(
    (line) => `a line of ${unitsLabel(line, actor)}`,
  );
  return `ordered ${listLabel(lines)}`;
}

// What an attack did to the unit it struck.
function attackResultLabel(result: AttackResult): string {
  if (result.unitRouted) {
    return 'routed';
  }
  if (result.unitRetreated) {
    return 'retreats';
  }
  if (result.unitReversed) {
    return 'reversed';
  }

  // The unit took the attack and held.
  return 'holds';
}

// A committed card, or none.
function committedLabel(card: CommandCard | 'none'): string {
  return card === 'none' ? 'no card' : card.name;
}

// The line for a choice a player made.
function choiceLine(event: ProjectedPlayerChoiceEvent): string {
  switch (event.choiceType) {
    case 'setupUnits': {
      return `set up ${event.unitPlacements.length} units, commander at ${event.commanderCoordinate}`;
    }
    case 'chooseCard': {
      return event.card === 'hidden'
        ? 'chose a card, face down'
        : `chose ${event.card.name}`;
    }
    case 'moveCommander': {
      // The event names only where the commander ends; a commander kept in
      // place is told by the same line.
      return `moved the commander to ${event.to}`;
    }
    case 'issueCommands': {
      return allocationLabel(event.allocation, event.player);
    }
    case 'chooseMovingUnit': {
      return `moves ${unitName(event.unit, event.player)}`;
    }
    case 'moveUnit': {
      const commander = event.moveCommander ? ', with the commander' : '';
      return `moved ${stepsLabel(event.path)}${commander}`;
    }
    case 'chooseShooter': {
      return `shoots with ${unitName(event.unit, event.player)}`;
    }
    case 'performRangedAttack': {
      const support =
        event.supportingUnits.length === 0
          ? ''
          : `, supported by ${unitsLabel(event.supportingUnits, event.player)}`;
      return `shot at ${unitName(event.targetUnit, event.player)}${support}`;
    }
    case 'commitToMovement': {
      return `committed ${committedLabel(event.committedCard)} to the move`;
    }
    case 'commitToRangedAttack': {
      return `committed ${committedLabel(event.committedCard)} to the ranged attack`;
    }
    case 'commitToRangedDefense': {
      return `committed ${committedLabel(event.committedCard)} to the defence`;
    }
    case 'commitToMelee': {
      return `committed ${committedLabel(event.committedCard)} to the melee`;
    }
    case 'chooseMeleeResolution': {
      return `resolves the melee at ${event.space}`;
    }
    case 'chooseWhetherToRetreat': {
      return event.choosesToRetreat ? 'chose to retreat' : 'chose to stand';
    }
    case 'chooseRetreatOption': {
      return `retreated ${stepsLabel(event.path)}`;
    }
    case 'chooseRoutDiscard': {
      const names = event.cards.map((card) => card.name).join(', ');
      return event.cards.length === 0
        ? 'discarded nothing'
        : `discarded ${names}`;
    }
    case 'chooseRally': {
      return event.performRally ? 'chose to rally' : 'chose not to rally';
    }
    case 'assignUnitSupport': {
      const count = event.assignments.length;
      return count === 0
        ? 'gave no support'
        : `gave support with ${unitsLabel(
            event.assignments.map((entry) => entry.unit),
            event.player,
          )}`;
    }
    default: {
      // A choice this client has no words for yet still shows that it happened.
      return 'made a choice';
    }
  }
}

// The line for something the rules did, or nothing for bookkeeping a player
// does not need to read (a phase closing, a choice being opened).
function effectLine(event: GameEffectEvent): string | undefined {
  switch (event.effectType) {
    case 'revealCards': {
      return `Cards revealed: White ${event.white.name}, Black ${event.black.name}`;
    }
    case 'resolveInitiative': {
      return `${playerSideLabel(event.player)} takes the initiative`;
    }
    case 'resolveRally': {
      return `${playerSideLabel(event.player)} rallied, burning ${event.burntCard.name}`;
    }
    case 'resolveRout': {
      return `${playerSideLabel(event.player)} suffers a rout, penalty ${event.penalty}`;
    }
    case 'triggerRoutFromRetreat': {
      return 'A retreat with no way out becomes a rout';
    }
    case 'resolveRetreat': {
      return `${unitInstanceLabel(event.unit)} retreats ${stepsLabel(event.path)}`;
    }
    case 'resolveReverse': {
      return `${unitInstanceLabel(event.unit)} turns to face ${unitFacingLabel(event.facing)}`;
    }
    case 'startEngagement': {
      return `Engagement on the ${event.engagementType}: ${unitInstanceLabel(event.defendingUnit)}`;
    }
    case 'resolveFlankEngagement': {
      // The event carries nothing: the flanked unit turns to face its attacker.
      return 'The flanked unit turns to face its attacker';
    }
    case 'resolveMelee': {
      return `Melee: White ${attackResultLabel(event.attackResultOnWhiteUnit)}, Black ${attackResultLabel(event.attackResultOnBlackUnit)}`;
    }
    case 'resolveRangedAttack': {
      return `Ranged attack: the target ${attackResultLabel(event.attackResult)}`;
    }
    case 'skipLostCommanderMove': {
      return 'A lost commander does not move';
    }
    case 'roundEnd': {
      return 'The round ends';
    }
    case 'gameOver': {
      return `${playerSideLabel(event.winner)} wins`;
    }
    default: {
      // Bookkeeping: a phase or a step closing, or a choice being opened.
      return undefined;
    }
  }
}

/**
 * One event as a line of the game log, in words, with the side whose choice
 * it was; nothing for bookkeeping a player does not read. Built from the
 * event alone, so it reads the same at a seat, a watch and in a replay; an
 * opponent's face-down card stays face down.
 */
function eventLogLine(event: ProjectedEvent): EventLogLine | undefined {
  if (event.eventType === 'playerChoice') {
    // The choice, said as its maker's doing.
    return { side: event.player, text: choiceLine(event) };
  }
  const text = effectLine(event);

  // What the rules did, or nothing.
  return text === undefined ? undefined : { side: undefined, text };
}

export { type EventLogLine, eventLogLine };
