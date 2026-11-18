import { parseGameBotVsBotOutbound } from './parseGameBotVsBotOutbound';

describe('parseGameBotVsBotOutbound function', () => {
  it('passes the server’s own reason on for a step it played nothing for', () => {
    expect.hasAssertions();
    const message = parseGameBotVsBotOutbound(
      JSON.stringify({
        type: 'stepRejected',
        payload: { result: false, errorReason: 'The game is over.' },
      }),
    );

    expect(message).toStrictEqual({
      type: 'stepRejected',
      payload: { result: false, errorReason: 'The game is over.' },
    });
  }, 1000);

  it('raises a stream fault for an unreadable refusal, not a made-up one', () => {
    expect.hasAssertions();
    const message = parseGameBotVsBotOutbound(
      JSON.stringify({ type: 'stepRejected', payload: { broken: true } }),
    );

    expect(message.type).toBe('streamFault');
  }, 1000);

  it('raises a stream fault for a type the watch does not receive', () => {
    expect.hasAssertions();
    const message = parseGameBotVsBotOutbound(
      JSON.stringify({ type: 'choiceRejected', payload: {} }),
    );

    expect(message.type).toBe('streamFault');
  }, 1000);
});
