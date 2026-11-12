import {
  findMovementResolutionState,
  findPlacementAfterPath,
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
import { boardUnitView } from '@application/gameState';
import type { BoardUnitView } from '@application/gameState';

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
  coordinate: Coordinate;
  facing: UnitFacing;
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
  const signed = raw > 180 ? raw - 360 : raw;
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
  if (path.length === 0) {
    return undefined;
  }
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
  for (const [index, delta] of path.entries()) {
    const placement = findPlacementAfterPath(
      board,
      start,
      path.slice(0, index + 1),
      'advance',
    );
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
  const movement = findMovementResolutionState(before);
  if (movement === undefined) {
    return undefined;
  }
  const { placement, unit } = movement.movingUnit;
  const frames = framesForPath(before.boardState, placement, event.path);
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
  return playback;
}

/**
 * The playback for a commander's move: one straight slide from one space to
 * the next. A commander has no facing, so the angle stays still.
 *
 * @param event - The commander move event
 * @returns The playback, or undefined when the commander does not change space
 */
function commanderPlaybackFromEvent(
  event: MoveCommanderEvent,
): MovePlayback | undefined {
  if (event.from === event.to) {
    return undefined;
  }
  const playback: MovePlayback = {
    token: { kind: 'commander', side: event.player },
    frames: [
      { coordinate: event.from, facing: 'north', angle: 0, motion: 'start' },
      { coordinate: event.to, facing: 'north', angle: 0, motion: 'step' },
    ],
  };
  return playback;
}

/**
 * The playback for any player choice that moves something on the board, read
 * from the state before the choice is applied.
 *
 * @param before - The state before the event
 * @param event - Any player choice
 * @returns The playback, or undefined when the choice moves nothing to show
 */
function movePlaybackFromChoice(
  before: GameState,
  event: PlayerChoiceEvent | ProjectedPlayerChoiceEvent,
): MovePlayback | undefined {
  if (event.choiceType === 'moveUnit') {
    return movePlaybackFromEvent(before, event);
  }
  if (event.choiceType === 'moveCommander') {
    return commanderPlaybackFromEvent(event);
  }
  return undefined;
}

export {
  commanderPlaybackFromEvent,
  framesForPath,
  movePlaybackFromChoice,
  movePlaybackFromEvent,
};
export type { MovePlayback, MovePlaybackFrame, PlaybackToken };
