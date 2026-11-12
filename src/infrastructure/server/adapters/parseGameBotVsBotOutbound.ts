import { botVsBotInGameWsContract } from '@classicalmoser/prevail-contracts';
import type { GameBotVsBotOutbound } from '@ports';
import { readEnvelope, unreadableSnapshotFault } from './parseGameSeatOutbound';

/**
 * Parse a watch-socket text frame into a typed outbound message.
 * Undefined when the frame is not usable. An unreadable snapshot becomes a
 * `streamFault` with the reason spelled out; an unreadable `stepRejected`
 * becomes a synthetic one.
 */
function parseGameBotVsBotOutbound(
  raw: string,
): GameBotVsBotOutbound | undefined {
  let json: unknown = undefined;
  try {
    json = JSON.parse(raw);
  } catch {
    console.error('Bot-vs-bot WS: invalid JSON', raw);
    return undefined;
  }
  const envelope = readEnvelope(json);
  if (envelope === undefined) {
    console.error('Bot-vs-bot WS: envelope missing type/payload', json);
    return undefined;
  }
  const { type, payload } = envelope;
  const outbound = botVsBotInGameWsContract.validators.outbound;

  switch (type) {
    case 'playerChoice': {
      const parsed = outbound.playerChoice.safeParse(payload);
      if (!parsed.success) {
        console.error('Bot-vs-bot WS: invalid playerChoice', parsed.error);
        return undefined;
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
        return undefined;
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
      const fault = unreadableSnapshotFault(parsed.error.issues);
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
      return undefined;
    }
  }
}

export { parseGameBotVsBotOutbound };
