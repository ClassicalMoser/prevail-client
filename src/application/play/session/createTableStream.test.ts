import type { MovePlayback } from '@board';
import { createTableStream } from './createTableStream';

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

  it('records each folded event, and a new game starts the record afresh', () => {
    expect.hasAssertions();
    const stream = createTableStream();
    const roundEnd = {
      eventType: 'gameEffect',
      effectType: 'roundEnd',
    } as const;
    stream.folded(roundEnd);
    stream.folded(roundEnd);
    const before = stream.events().length;
    stream.connecting();
    stream.folded(roundEnd);

    expect([before, stream.events().length, stream.log().length]).toStrictEqual(
      [2, 1, 1],
    );
  }, 1000);
});
