import type { GameSeatOutbound } from '@ports';

import { parseGameSeatOutbound } from './parseGameSeatOutbound';

describe('parse game seat outbound', () => {
  it('returns nothing for invalid JSON', () => {
    expect.hasAssertions();
    const message = parseGameSeatOutbound('white', 'not-json');

    expect(message).toBeUndefined();
  }, 1000);

  it('returns nothing when the envelope lacks type and payload', () => {
    expect.hasAssertions();
    const message = parseGameSeatOutbound('white', JSON.stringify({ x: 1 }));

    expect(message).toBeUndefined();
  }, 1000);

  it('synthesizes a readable choiceRejected when the payload fails schema', () => {
    expect.hasAssertions();
    const message = parseGameSeatOutbound(
      'white',
      JSON.stringify({ type: 'choiceRejected', payload: { broken: true } }),
    );
    // Narrow the union so the assertion can read the rejection reason.
    const rejected = message as
      | Extract<GameSeatOutbound, { type: 'choiceRejected' }>
      | undefined;

    expect(rejected?.type).toBe('choiceRejected');
    expect(rejected?.payload.errorReason).toBe(
      'Choice rejected (unreadable server payload). You can retry.',
    );
  }, 1000);

  it('raises a stream fault for an unreadable gameSnapshot', () => {
    expect.hasAssertions();
    const message = parseGameSeatOutbound(
      'white',
      JSON.stringify({
        type: 'gameSnapshot',
        payload: { visibility: 'whiteSeen' },
      }),
    );
    // Narrow the union so the assertion can read the fault reason.
    const fault = message as
      | Extract<GameSeatOutbound, { type: 'streamFault' }>
      | undefined;

    expect(fault?.type).toBe('streamFault');
    expect(fault?.payload.reason).toMatch(
      /^The server sent a game state this client cannot read\. .+/u,
    );
  }, 1000);
});
