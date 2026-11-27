import {
  addCommanderToBoard,
  createEmptyGameState,
  findPlacementAfterPath,
} from '@classicalmoser/prevail-rules/domain';
import { createGameStateWithBoard } from '@classicalmoser/prevail-rules/testing';
import type { UnitPlacement } from '@classicalmoser/prevail-rules/domain';

import { commanderPlaybackFromEvent, framesForPath } from './movePlayback';

// An empty mini board is enough: path geometry never reads what stands on it.
const board = createEmptyGameState('mini').boardState;
// White's commander stands on E-5 before the move.
const commanderOnE5 = createGameStateWithBoard(
  addCommanderToBoard(board, 'white', 'E-5'),
);
const start: UnitPlacement = { coordinate: 'E-5', facing: 'south' };

describe('framesForPath and commanderPlaybackFromEvent functions', () => {
  it('has nothing to play for an empty path', () => {
    expect.hasAssertions();

    expect(framesForPath(board, start, [])).toBeUndefined();
  }, 1000);

  it('starts where the unit stood and ends where the rules leave it', () => {
    expect.hasAssertions();
    const path = ['step', 'turnLeft', 'step'] as const;

    const frames = framesForPath(board, start, path);
    const end = findPlacementAfterPath(board, start, path, 'advance');

    expect(frames?.map((frame) => frame.motion)).toStrictEqual([
      'start',
      'step',
      'turn',
      'step',
    ]);
    expect(frames?.at(0)?.coordinate).toBe(start.coordinate);
    expect(frames?.at(-1)?.coordinate).toBe(end?.coordinate);
    expect(frames?.at(-1)?.facing).toBe(end?.facing);
  }, 1000);

  it('turns by the short way round and keeps accumulating', () => {
    expect.hasAssertions();

    const frames = framesForPath(board, start, ['turnLeft', 'turnLeft']);

    // Facing south (180°), each left turn is 45° the same way: never a swing
    // back round through 315°.
    expect(frames?.map((frame) => frame.angle)).toStrictEqual([180, 135, 90]);
  }, 1000);

  it('turns about as a half turn', () => {
    expect.hasAssertions();

    const frames = framesForPath(board, start, ['turnAbout']);

    expect(frames?.map((frame) => frame.angle)).toStrictEqual([180, 360]);
  }, 1000);

  it('slides a commander straight from one space to the next', () => {
    expect.hasAssertions();

    const playback = commanderPlaybackFromEvent(commanderOnE5, {
      eventType: 'playerChoice',
      choiceType: 'moveCommander',
      player: 'white',
      to: 'E-6',
    });

    expect(playback?.token).toStrictEqual({ kind: 'commander', side: 'white' });
    expect(playback?.frames.map((frame) => frame.coordinate)).toStrictEqual([
      'E-5',
      'E-6',
    ]);
  }, 1000);

  it('has nothing to play when the commander stays put', () => {
    expect.hasAssertions();

    expect(
      commanderPlaybackFromEvent(commanderOnE5, {
        eventType: 'playerChoice',
        choiceType: 'moveCommander',
        player: 'white',
        to: 'E-5',
      }),
    ).toBeUndefined();
  }, 1000);
});
