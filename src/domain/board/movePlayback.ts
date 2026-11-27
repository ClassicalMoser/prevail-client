import {
  findMovementResolutionState,
  findPlacementAfterPath,
  getCommanderSpace,
  getPositionOfUnit,
} from '@classicalmoser/prevail-rules/domain';
import type {
  Board,
  Coordinate,
  GameState,
  MoveDelta,
  MoveCommanderEvent,
  MoveUnitEvent,
  PlayerChoiceEvent,
  PlayerSide,
  ProjectedPlayerChoiceEvent,
  UnitFacing,
  UnitPlacement,
} from '@classicalmoser/prevail-rules/domain';
import { boardUnitView } from '@gameState';
import type { BoardUnitView } from '@gameState';

/** Clockwise degrees from north for each facing, as the unit token is drawn. */
const facingDegrees: Record<UnitFacing, number> = {
  north: 0,
  northEast: 45,
  east: 90,
  southEast: 135,
  south: 180,
  southWest: 225,
  west: 270,
  northWest: 315,
};

/**
 * One resting place along a move: where the token stands and how far it has
 * turned in total. `angle` is cumulative, not a compass bearing, so a turn from
 * north-west to north is +45° and the token never spins back round 315°.
 */
interface MovePlaybackFrame {
  /** The space the token rests on at this frame. */
  coordinate: Coordinate;
  /** The way it faces here; a commander always reads north. */
  facing: UnitFacing;
  /** Cumulative degrees turned, so the token turns the short way round. */
  angle: number;
  /** What got the token here from the frame before; `start` for the first. */
  motion: 'start' | 'step' | 'turn';
}

/**
 * A move to replay on the board: the token to draw, and the frames it passes
 * through, from where it began to where the move leaves it.
 */
interface MovePlayback {
  /** What travels: a unit chip, facing the way it began, or a commander. */
  token: PlaybackToken;
  /** Where the token passes, first to last; the last is where the state leaves it. */
  frames: MovePlaybackFrame[];
}

/** The thing a replay draws moving. A commander is a marker and never turns. */
type PlaybackToken =
  | { kind: 'unit'; unit: BoardUnitView }
  | { kind: 'commander'; side: PlayerSide };

/**
 * The signed turn between two facings, in degrees, taking the short way
 * round. A half turn is +180 either way; the sign only matters for a quarter
 * or an eighth.
 */
function turnDegrees(from: UnitFacing, to: UnitFacing): number {
  const raw = (facingDegrees[to] - facingDegrees[from] + 360) % 360;

  // A turn is 45° either way or 180° about (§5.2.1); the signed form takes
  // the short way so the token never spins the long way round on screen.
  const signed = raw > 180 ? raw - 360 : raw;
  // The caller gets the degrees to add to the token's running angle.
  return signed;
}

/**
 * The frames of a path walked from `start`: one for the start, then one per
 * step or turn. Placements come from the rules' `findPlacementAfterPath`, so
 * the client does no step or turn geometry of its own.
 *
 * @param board - The board the path is walked on
 * @param start - Where and how the unit stood when the move began
 * @param path - The steps and turns, in order
 * @returns The frames, or undefined when the path is empty or leaves the board
 */
function framesForPath(
  board: Board,
  start: UnitPlacement,
  path: readonly MoveDelta[],
): MovePlaybackFrame[] | undefined {
  // TODO(wrong): an empty path means a move event that moves nothing; the rules validate a move before it is applied, so asking for its frames is a fault, yet this answers undefined and the replay silently does not play. Settle by whether the stream may carry such a move (then say so) or it should throw.
  if (path.length === 0) {
    return undefined;
  }

  // The first frame is the unit where its move began, with no motion yet.
  const frames: MovePlaybackFrame[] = [
    {
      coordinate: start.coordinate,
      facing: start.facing,
      angle: facingDegrees[start.facing],
      motion: 'start',
    },
  ];
  let previous = start;
  let angle = facingDegrees[start.facing];

  // One frame per step or turn (§5.1, §5.2), so the token can be animated move by move.
  for (const [index, delta] of path.entries()) {
    // Each placement is the rules' answer for the path so far, never worked
    // out here, so the replay agrees with the state that follows.
    const placement = findPlacementAfterPath(
      board,
      start,
      path.slice(0, index + 1),
      'advance',
    );
    // TODO(wrong): `findPlacementAfterPath` answers undefined only for a step off the board, which a validated move never makes; this guard hides that fault as "no replay". Settle by throwing here, as DESIGN asks of a question that should not be asked.
    if (placement === undefined) {
      return undefined;
    }
    angle += turnDegrees(previous.facing, placement.facing);
    frames.push({
      coordinate: placement.coordinate,
      facing: placement.facing,
      angle,
      motion: delta === 'step' ? 'step' : 'turn',
    });
    previous = placement;
  }
  // The caller gets the start and every step or turn after it, in order.
  return frames;
}

/**
 * The playback for a move event about to be applied, read from the state it
 * is applied to. The movement in progress names the unit and where it stands,
 * and the event supplies the path.
 *
 * @param before - The state before the event is applied
 * @param event - The move event
 * @returns The playback, or undefined when there is nothing to show: no
 * movement in progress, or an empty or off-board path
 */
function movePlaybackFromEvent(
  before: GameState,
  event: MoveUnitEvent,
): MovePlayback | undefined {
  // A move is made while a movement resolves (§4.3.10); the unit and where it
  // began are read from that resolution, since the event names only the path.
  const movement = findMovementResolutionState(before);

  // TODO(wrong): a moveUnit event outside a movement resolution cannot be legal, so this is a fault answered with "nothing to show". Settle by whether replay is meant to be best-effort cosmetics (keep, and say so) or a loud fault.
  if (movement === undefined) {
    return undefined;
  }
  // The resolution names the unit; where it stands is read from the board.
  const unit = movement.movingUnit;
  const placement = getPositionOfUnit(before, unit);
  const frames = framesForPath(before.boardState, placement, event.path);

  // No frames: the replay is skipped and the board jumps to the end state.
  if (frames === undefined) {
    return undefined;
  }
  const playback: MovePlayback = {
    token: {
      kind: 'unit',
      unit: boardUnitView(unit, placement.facing, false),
    },
    frames,
  };
  // The caller gets a unit token and its frames, to draw the move before the
  // state's new board is shown.
  return playback;
}

/**
 * The playback for a commander's move: one straight slide from one space to
 * the next. A commander has no facing, so the angle stays still.
 *
 * @param before - The state before the event, which holds where it starts
 * @param event - The commander move event
 * @returns The playback, or undefined when the commander does not change space
 */
function commanderPlaybackFromEvent(
  before: GameState,
  event: MoveCommanderEvent,
): MovePlayback | undefined {
  // The event names only where the commander ends, so where it starts is
  // read from the board before the move.
  const from = getCommanderSpace(event.player, before);

  // A commander may stay where it is (§4.2.6), so there is no slide to show.
  if (from === event.to) {
    return undefined;
  }

  // A commander has no facing (§4.2.3), so both frames face north and the
  // angle never changes: the token only slides.
  const playback: MovePlayback = {
    token: { kind: 'commander', side: event.player },
    frames: [
      { coordinate: from, facing: 'north', angle: 0, motion: 'start' },
      { coordinate: event.to, facing: 'north', angle: 0, motion: 'step' },
    ],
  };
  // The caller gets a commander marker sliding from its old space to the new.
  return playback;
}

/**
 * The playback for any player choice that moves something on the board, read
 * from the state before the choice is applied.
 *
 * @param before - The state before the event
 * @param event - Any player choice
 * @returns The playback, or undefined when the choice moves nothing to show
 *
 * Read by `foldStreamEvent`, which stores the playback for the board to draw.
 */
function movePlaybackFromChoice(
  before: GameState,
  event: PlayerChoiceEvent | ProjectedPlayerChoiceEvent,
): MovePlayback | undefined {
  // A unit's move (§4.3.10) is replayed from its path.
  if (event.choiceType === 'moveUnit') {
    return movePlaybackFromEvent(before, event);
  }

  // The commander's move in Phase 2 (§4.2.1) is a slide.
  if (event.choiceType === 'moveCommander') {
    return commanderPlaybackFromEvent(before, event);
  }

  // Every other choice moves nothing on the board, so there is nothing to replay.
  return undefined;
}

export {
  commanderPlaybackFromEvent,
  framesForPath,
  movePlaybackFromChoice,
  movePlaybackFromEvent,
};
export type { MovePlayback, MovePlaybackFrame, PlaybackToken };
