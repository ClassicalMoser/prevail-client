import type { MovePlayback } from '../board/movePlayback';
import { createTableStream } from './createTableStream';

/** A replay in progress. A commander with no frames is enough: the stream only holds it. */
const playback: MovePlayback = {
  token: { kind: 'commander', side: 'white' },
  frames: [],
};

/** What a table shows about its socket across a reconnect and a recovery. */
describe('table stream', () => {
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
});
