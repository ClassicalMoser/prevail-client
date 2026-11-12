import {
  findMeleeResolutionState,
  findMovementResolutionState,
  findRangedAttackResolutionState,
  getPositionOfUnit,
} from '@classicalmoser/prevail-rules/domain';
import type {
  Coordinate,
  GameState,
  PlayerSide,
  UnitInstance,
} from '@classicalmoser/prevail-rules/domain';
import { unitLabelsAtCoordinate } from './combatContextFromState';

/** A unit named for the seat reading it, with the space it stands on. */
interface CommitUnit {
  name: string;
  playerSide: PlayerSide;
  /** Undefined when the unit is off the board. */
  coordinate: Coordinate | undefined;
}

/**
 * What a seat is committing a card to, in the order the rules ask it.
 * Melee is an engaged pair at one space. A move and a shot name one unit. A
 * shot being answered names the shooter and the target.
 */
type CommitSubject =
  | { kind: 'melee'; location: Coordinate; units: CommitUnit[] }
  | { kind: 'movement'; mover: CommitUnit }
  | { kind: 'rangedAttack'; shooter: CommitUnit }
  | { kind: 'rangedDefense'; shooter: CommitUnit; target: CommitUnit };

/** "your Legion" or "enemy Velites": the owner as the reading seat sees it. */
function ownedName(unit: CommitUnit, seat: PlayerSide): string {
  const owner = unit.playerSide === seat ? 'your' : 'enemy';
  const text = `${owner} ${unit.name}`;
  return text;
}

/** "your Legion at B-3", or just the name when the unit is off the board. */
function placedName(unit: CommitUnit, seat: PlayerSide): string {
  const name = ownedName(unit, seat);
  const text =
    unit.coordinate === undefined ? name : `${name} at ${unit.coordinate}`;
  return text;
}

/** The sentence's first letter in capitals, since it opens with "your". */
function capitalized(text: string): string {
  const first = text.charAt(0).toUpperCase();
  const sentence = `${first}${text.slice(1)}`;
  return sentence;
}

/**
 * Words for what the seat is committing a card to, read from its own side:
 * "Your Legion at B-3 is moving", "Enemy Velites at C-2 is shooting your
 * Legion at B-3", "Melee at B-3: your Legion against enemy Velites".
 *
 * @param subject - What the commitment is for
 * @param seat - The seat reading it, so owners read as "your" or "enemy"
 * @returns One sentence, without a closing full stop
 */
function commitSubjectText(subject: CommitSubject, seat: PlayerSide): string {
  switch (subject.kind) {
    case 'melee': {
      const names = subject.units.map((unit) => ownedName(unit, seat));
      const pair = names.join(' against ');
      const text = `Melee at ${subject.location}: ${pair}`;
      return text;
    }
    case 'movement': {
      const text = capitalized(`${placedName(subject.mover, seat)} is moving`);
      return text;
    }
    case 'rangedAttack': {
      const text = capitalized(
        `${placedName(subject.shooter, seat)} is taking a shot`,
      );
      return text;
    }
    case 'rangedDefense': {
      const shooter = placedName(subject.shooter, seat);
      const target = placedName(subject.target, seat);
      const text = capitalized(`${shooter} is shooting ${target}`);
      return text;
    }
    default: {
      const _exhaustive: never = subject;
      return _exhaustive;
    }
  }
}

/** A unit and where it stands, or no space if it has left the board. */
function commitUnit(state: GameState, unit: UnitInstance): CommitUnit {
  let coordinate: Coordinate | undefined = undefined;
  try {
    coordinate = getPositionOfUnit(state.boardState, unit).coordinate;
  } catch {
    // The unit is off the board; the line then names it without a space.
  }
  const view: CommitUnit = {
    name: unit.unitType.name,
    playerSide: unit.playerSide,
    coordinate,
  };
  return view;
}

/**
 * What the seat's commit choice is for, read from the resolution in progress.
 * The rules ask for a commitment before the target or the move is written, so
 * the unit moving or shooting is known but not yet where it goes.
 *
 * @param state - The game state, or undefined before one arrives
 * @param choiceType - The commit choice the seat was offered
 * @param seat - The seat reading it
 * @returns One sentence, or undefined when no such resolution is in progress
 */
function commitSubjectFromState(
  state: GameState | undefined,
  choiceType: string,
  seat: PlayerSide,
): string | undefined {
  if (state === undefined) {
    return undefined;
  }
  let subject: CommitSubject | undefined = undefined;
  if (choiceType === 'commitToMelee') {
    const melee = findMeleeResolutionState(state);
    if (melee !== undefined) {
      subject = {
        kind: 'melee',
        location: melee.location,
        units: unitLabelsAtCoordinate(state.boardState, melee.location).map(
          (unit) => ({
            name: unit.name,
            playerSide: unit.playerSide,
            coordinate: undefined,
          }),
        ),
      };
    }
  } else if (choiceType === 'commitToMovement') {
    const movement = findMovementResolutionState(state);
    if (movement !== undefined) {
      subject = {
        kind: 'movement',
        mover: commitUnit(state, movement.movingUnit.unit),
      };
    }
  } else if (choiceType === 'commitToRangedAttack') {
    const ranged = findRangedAttackResolutionState(state);
    if (ranged !== undefined) {
      subject = {
        kind: 'rangedAttack',
        shooter: commitUnit(state, ranged.attackingUnit),
      };
    }
  } else if (choiceType === 'commitToRangedDefense') {
    const ranged = findRangedAttackResolutionState(state);
    if (ranged !== undefined && ranged.defendingUnit !== 'pending') {
      subject = {
        kind: 'rangedDefense',
        shooter: commitUnit(state, ranged.attackingUnit),
        target: commitUnit(state, ranged.defendingUnit),
      };
    }
  }
  const text =
    subject === undefined ? undefined : commitSubjectText(subject, seat);
  return text;
}

export { commitSubjectFromState, commitSubjectText };
export type { CommitSubject, CommitUnit };
