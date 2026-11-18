import type { MovePlayback } from '@board';
import { createEmptyGameState } from '@classicalmoser/prevail-rules/domain';
import type { GameEffectEvent } from '@classicalmoser/prevail-rules/domain';
import { createTableStream } from './createTableStream';

/** An event with a line in the log. */
const roundEnd: GameEffectEvent = {
  eventType: 'gameEffect',
  effectType: 'roundEnd',
};

/** A replay in progress. A commander with no frames is enough: the stream only holds it. */
const playback: MovePlayback = {
  token: { kind: 'commander', side: 'white' },
  frames: [],
};

/** What a table shows about its socket across a reconnect and a recovery. */
describe('createTableStream function', () => {
  it('drops the last game’s fault and replay when a new game connects', () => {
    expect.hasAssertions();
    const stream = createTableStream();
    stream.statusChanged('open');
    stream.faulted('The server sent a game state this client cannot read.');
    stream.replay(playback);
    stream.connecting();

    expect([
      stream.status(),
      stream.fault(),
      stream.movePlayback(),
    ]).toStrictEqual(['connecting', undefined, undefined]);
  }, 1000);

  it('keeps a replay when the stream recovers from a fault', () => {
    expect.hasAssertions();
    const stream = createTableStream();
    stream.replay(playback);
    stream.faulted('unreadable');
    stream.recovered();

    expect([stream.fault(), stream.movePlayback()]).toStrictEqual([
      undefined,
      playback,
    ]);
  }, 1000);

  it('shows a past point, and no further than the present', () => {
    expect.hasAssertions();
    const stream = createTableStream();
    const opened = createEmptyGameState('mini');
    const later = { ...opened, currentInitiative: 'black' as const };
    stream.snapshotted(opened);
    stream.folded(roundEnd, later);
    stream.view(0);
    const past = stream.shownPast();
    stream.view(5);

    expect([past, stream.viewing(), stream.shownPast()]).toStrictEqual([
      opened,
      undefined,
      undefined,
    ]);
  }, 1000);

  it('counts folded events, not whole states, and a new game starts afresh', () => {
    expect.hasAssertions();
    const stream = createTableStream();
    const state = createEmptyGameState('mini');
    stream.snapshotted(state);
    stream.folded(roundEnd, state);
    stream.folded(roundEnd, state);
    const before = [stream.folds(), stream.log().length];
    stream.view(0);
    stream.connecting();

    expect([before, stream.points().length, stream.viewing()]).toStrictEqual([
      [2, 3],
      0,
      undefined,
    ]);
  }, 1000);

  it('takes a second whole state with no event between as the first', () => {
    expect.hasAssertions();
    const stream = createTableStream();
    const state = createEmptyGameState('mini');
    stream.snapshotted(state);
    stream.snapshotted(state);
    stream.folded(roundEnd, state);
    stream.snapshotted(state);

    expect(stream.points().map((point) => point.event)).toStrictEqual([
      undefined,
      roundEnd,
      undefined,
    ]);
  }, 1000);

  it('takes a record as its whole timeline, back at the present', () => {
    expect.hasAssertions();
    const stream = createTableStream();
    const state = createEmptyGameState('mini');
    stream.snapshotted(state);
    stream.folded(roundEnd, state);
    stream.view(0);
    stream.recorded([
      { state, event: undefined },
      { state, event: roundEnd },
      { state, event: roundEnd },
    ]);

    expect([stream.points().length, stream.viewing()]).toStrictEqual([
      3,
      undefined,
    ]);
  }, 1000);
});
