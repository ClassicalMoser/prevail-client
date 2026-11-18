import {
  findMeleeResolutionState,
  findMovementResolutionState,
  findRangedAttackResolutionState,
  findPositionOfUnit,
} from '@classicalmoser/prevail-rules/domain';
import type {
  Coordinate,
  GameState,
  PlayerChoiceType,
  PlayerSide,
  UnitInstance,
} from '@classicalmoser/prevail-rules/domain';
import { unitLabelsAtCoordinate } from './combatContextFromState';

/** A unit named for the seat reading it, with the space it stands on. */
interface CommitUnit {
  /** The unit type's printed name. */
  name: string;
  /** The owner, so the sentence can say "your" or "enemy". */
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
  // The player must know whose unit the card is lent to.
  const owner = unit.playerSide === seat ? 'your' : 'enemy';
  const text = `${owner} ${unit.name}`;
  // The caller gets the unit named from the reading seat's side.
  return text;
}

/** "your Legion at B-3", or just the name when the unit is off the board. */
function placedName(unit: CommitUnit, seat: PlayerSide): string {
  const name = ownedName(unit, seat);

  // The space says which of two same-named units is meant; a unit that has
  // left the board has none to give.
  const text =
    unit.coordinate === undefined ? name : `${name} at ${unit.coordinate}`;
  // The caller gets the unit with its place where it has one.
  return text;
}

/** The sentence's first letter in capitals, since it opens with "your". */
function capitalized(text: string): string {
  // "your" is lower case mid-phrase, so the sentence's own first word is raised.
  const first = text.charAt(0).toUpperCase();
  const sentence = `${first}${text.slice(1)}`;
  // The caller gets a sentence that opens like one.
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
    // A melee commitment names both fighters (§8.4: first player commits first).
    // The space is stated once, so the units carry no coordinate of their own.
    case 'melee': {
      const names = subject.units.map((unit) => ownedName(unit, seat));
      const pair = names.join(' against ');
      const text = `Melee at ${subject.location}: ${pair}`;
      // The caller gets who fights whom and where.
      return text;
    }
    // The mover commits before the move is made (§4.3.10), so the sentence
    // names the unit about to move and no destination.
    case 'movement': {
      const text = capitalized(`${placedName(subject.mover, seat)} is moving`);
      // The caller gets who is about to move.
      return text;
    }
    // The attacker commits before choosing a target (§4.3.11), so only the
    // shooter can be named.
    case 'rangedAttack': {
      const text = capitalized(
        `${placedName(subject.shooter, seat)} is taking a shot`,
      );
      // The caller gets who is about to shoot.
      return text;
    }
    // The defender commits after the target is chosen (§4.3.11), so both are known.
    case 'rangedDefense': {
      const shooter = placedName(subject.shooter, seat);
      const target = placedName(subject.target, seat);
      const text = capitalized(`${shooter} is shooting ${target}`);
      // The caller gets the shooter and the unit under fire.
      return text;
    }
    // Every kind is named above, so a kind added later is a type error here.
    default: {
      const _exhaustive: never = subject;
      return _exhaustive;
    }
  }
}

/** A unit and where it stands, or no space if it has left the board. */
// TODO(composition): the name, side and space of a unit are also worked out by `unitLabelsAtCoordinate` here and `unitInstanceLabel` in @gameState; compared by reading, they differ in that this one finds the unit's space and may answer none. Settle by whether one unit-naming helper can carry both.
function commitUnit(state: GameState, unit: UnitInstance): CommitUnit {
  // The unit is off the board; the line then names it without a space.
  const placement = findPositionOfUnit(state.boardState, unit);
  const view: CommitUnit = {
    name: unit.unitType.name,
    playerSide: unit.playerSide,
    coordinate: placement?.coordinate,
  };
  // The caller gets the unit named, and placed when it is still on the board.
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
 *
 * Absence is an answer, not a fault: the choice presenter asks for any commit
 * choice before it knows a resolution exists, and shows no subject line then.
 * Read by `choicePresentationMemo` for the commit rail.
 */
function commitSubjectFromState(
  state: GameState | undefined,
  choiceType: PlayerChoiceType | undefined,
  seat: PlayerSide,
): string | undefined {
  // No game has arrived, so there is nothing to commit a card to.
  if (state === undefined) {
    return undefined;
  }

  // Each commit choice has its own resolution to read the subject from.
  // Any other choice, or none, leaves the subject unset and the line absent.
  let subject: CommitSubject | undefined = undefined;
  if (choiceType === 'commitToMelee') {
    // Both fighters are named from the board: the melee's own state holds
    // only the location and the commitments.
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
    // The unit about to move is the subject; it is committed for before it moves (§4.3.10).
    const movement = findMovementResolutionState(state);
    if (movement !== undefined) {
      subject = {
        kind: 'movement',
        mover: commitUnit(state, movement.movingUnit.unit),
      };
    }
  } else if (choiceType === 'commitToRangedAttack') {
    // The shooter is known; the target is not yet chosen (§4.3.11 step 2 before step 3).
    const ranged = findRangedAttackResolutionState(state);
    if (ranged !== undefined) {
      subject = {
        kind: 'rangedAttack',
        shooter: commitUnit(state, ranged.attackingUnit),
      };
    }
  } else if (choiceType === 'commitToRangedDefense') {
    // The defender answers once a target is chosen (§4.3.11 step 5); a pending
    // defender means the question is not yet this seat's, so no subject.
    const ranged = findRangedAttackResolutionState(state);
    if (ranged !== undefined && ranged.defendingUnit !== 'pending') {
      subject = {
        kind: 'rangedDefense',
        shooter: commitUnit(state, ranged.attackingUnit),
        target: commitUnit(state, ranged.defendingUnit),
      };
    }
  }

  // The caller gets the sentence for the resolution found, or nothing to
  // show when the choice has no matching resolution in progress.
  const text =
    subject === undefined ? undefined : commitSubjectText(subject, seat);
  return text;
}

export { commitSubjectFromState, commitSubjectText };
export type { CommitSubject, CommitUnit };
