import type { GameSeatOutbound } from '@ports';

import { parseGameSeatOutbound } from './parseGameSeatOutbound';

describe('parseGameSeatOutbound function', () => {
  it('raises a stream fault for a frame that is not JSON', () => {
    expect.hasAssertions();
    const message = parseGameSeatOutbound('white', 'not-json');

    expect(message).toStrictEqual({
      type: 'streamFault',
      payload: {
        reason:
          'The server sent a message this client cannot read. It is not JSON.',
      },
    });
  }, 1000);

  it('raises a stream fault when the envelope lacks type and payload', () => {
    expect.hasAssertions();
    const message = parseGameSeatOutbound('white', JSON.stringify({ x: 1 }));

    expect(message).toStrictEqual({
      type: 'streamFault',
      payload: {
        reason:
          'The server sent a message this client cannot read. It has no type and payload.',
      },
    });
  }, 1000);

  it('raises a stream fault for an event that fails its schema, rather than dropping it', () => {
    expect.hasAssertions();
    const message = parseGameSeatOutbound(
      'white',
      JSON.stringify({ type: 'gameEffect', payload: { broken: true } }),
    );

    expect(message?.type).toBe('streamFault');
  }, 1000);

  it('raises a stream fault for a message type a seat does not receive', () => {
    expect.hasAssertions();
    const message = parseGameSeatOutbound(
      'white',
      JSON.stringify({ type: 'somethingNew', payload: {} }),
    );

    expect(message).toStrictEqual({
      type: 'streamFault',
      payload: {
        reason:
          'The server sent a message this client cannot read. Its type "somethingNew" is not one this socket receives.',
      },
    });
  }, 1000);

  it('raises a stream fault for an unreadable choiceRejected, not a rejection the player could retry', () => {
    expect.hasAssertions();
    const message = parseGameSeatOutbound(
      'white',
      JSON.stringify({ type: 'choiceRejected', payload: { broken: true } }),
    );
    // Narrow the union so the assertion can read the fault reason.
    const fault = message as
      | Extract<GameSeatOutbound, { type: 'streamFault' }>
      | undefined;

    expect(fault?.type).toBe('streamFault');
    expect(fault?.payload.reason).toMatch(
      /^The server sent a rejection this client cannot read\. .+/u,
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
