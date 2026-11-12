import { botVsBotInGameWsContract } from '@classicalmoser/prevail-contracts';
import type { GameBotVsBotOutbound } from '@ports';
import { readFrame } from './readFrame';
import {
  schemaIssuesDetail,
  unreadableFrameFault,
} from './unreadableFrameFault';

/**
 * Parse a watch-socket text frame into a typed outbound message.
 * Every frame becomes a message: one this client cannot read becomes a
 * `streamFault` with the reason spelled out, never a silent drop, and an
 * unreadable `stepRejected` becomes a synthetic one.
 */
function parseGameBotVsBotOutbound(raw: string): GameBotVsBotOutbound {
  const frame = readFrame(raw);
  if (!frame.read) {
    return frame.fault;
  }
  const { type, payload } = frame;
  const outbound = botVsBotInGameWsContract.validators.outbound;

  switch (type) {
    case 'playerChoice': {
      const parsed = outbound.playerChoice.safeParse(payload);
      if (!parsed.success) {
        console.error('Bot-vs-bot WS: invalid playerChoice', parsed.error);
        const fault = unreadableFrameFault(
          'a player choice',
          schemaIssuesDetail(parsed.error.issues),
        );
        return fault;
      }
      const message: GameBotVsBotOutbound = {
        type: 'playerChoice',
        payload: parsed.data,
      };
      return message;
    }
    case 'gameEffect': {
      const parsed = outbound.gameEffect.safeParse(payload);
      if (!parsed.success) {
        console.error('Bot-vs-bot WS: invalid gameEffect', parsed.error);
        const fault = unreadableFrameFault(
          'a game effect',
          schemaIssuesDetail(parsed.error.issues),
        );
        return fault;
      }
      const message: GameBotVsBotOutbound = {
        type: 'gameEffect',
        payload: parsed.data,
      };
      return message;
    }
    case 'gameSnapshot': {
      const parsed = outbound.gameSnapshot.safeParse(payload);
      if (parsed.success) {
        const message: GameBotVsBotOutbound = {
          type: 'gameSnapshot',
          payload: parsed.data,
        };
        return message;
      }
      console.error('Bot-vs-bot WS: invalid gameSnapshot', parsed.error);
      const fault = unreadableFrameFault(
        'a game state',
        schemaIssuesDetail(parsed.error.issues),
      );
      return fault;
    }
    case 'stepRejected': {
      const parsed = outbound.stepRejected.safeParse(payload);
      const message: GameBotVsBotOutbound = {
        type: 'stepRejected',
        payload: parsed.success
          ? parsed.data
          : {
              result: false,
              errorReason: 'The step was refused (unreadable server payload).',
            },
      };
      return message;
    }
    default: {
      console.error('Bot-vs-bot WS: unknown outbound type', type);
      const fault = unreadableFrameFault(
        'a message',
        `Its type "${String(type)}" is not one this socket receives.`,
      );
      return fault;
    }
  }
}

export { parseGameBotVsBotOutbound };
