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
 *
 * Boundary: the socket's frame text becomes a typed `GameBotVsBotOutbound`,
 * read by `botVsBotInGameWsContract`'s outbound schemas. Total: does not throw.
 */
function parseGameBotVsBotOutbound(raw: string): GameBotVsBotOutbound {
  // The envelope first: text that is not `{ type, payload }` JSON is a fault.
  const frame = readFrame(raw);
  if (!frame.read) {
    // The caller gets a `streamFault`; the watch page shows it.
    return frame.fault;
  }
  const { type, payload } = frame;
  const outbound = botVsBotInGameWsContract.validators.outbound;

  switch (type) {
    // A choice one of the bots made, as the server applied it.
    case 'playerChoice': {
      const parsed = outbound.playerChoice.safeParse(payload);
      if (!parsed.success) {
        console.error('Bot-vs-bot WS: invalid playerChoice', parsed.error);
        const fault = unreadableFrameFault(
          'a player choice',
          schemaIssuesDetail(parsed.error.issues),
        );

        // The caller gets a fault, not a dropped event.
        return fault;
      }
      const message: GameBotVsBotOutbound = {
        type: 'playerChoice',
        payload: parsed.data,
      };

      // The caller gets the choice to fold onto the watch's state.
      return message;
    }
    // An effect the engine applied by itself.
    case 'gameEffect': {
      const parsed = outbound.gameEffect.safeParse(payload);
      if (!parsed.success) {
        console.error('Bot-vs-bot WS: invalid gameEffect', parsed.error);
        const fault = unreadableFrameFault(
          'a game effect',
          schemaIssuesDetail(parsed.error.issues),
        );

        // The caller gets a fault, not a dropped effect.
        return fault;
      }
      const message: GameBotVsBotOutbound = {
        type: 'gameEffect',
        payload: parsed.data,
      };

      // The caller gets the effect to fold onto the watch's state.
      return message;
    }
    // The whole state, for the opening position or a catch-up.
    case 'gameSnapshot': {
      const parsed = outbound.gameSnapshot.safeParse(payload);
      if (parsed.success) {
        const message: GameBotVsBotOutbound = {
          type: 'gameSnapshot',
          payload: parsed.data,
        };

        // The caller gets the state the watch takes whole.
        return message;
      }
      console.error('Bot-vs-bot WS: invalid gameSnapshot', parsed.error);
      const fault = unreadableFrameFault(
        'a game state',
        schemaIssuesDetail(parsed.error.issues),
      );

      // The caller gets a fault the page shows, never a guessed state.
      return fault;
    }
    // The server had no choice to play for a step the watcher asked for.
    case 'stepRejected': {
      // TODO(wrong): an unreadable `stepRejected` is turned into a made-up refusal, as `parseGameSeatOutbound` does for `choiceRejected`, and unlike the other cases it is not even logged. A server fault is shown as "the step was refused", which ends useful stepping. What would settle it: return `unreadableFrameFault('a step refusal', ...)`.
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

      // The caller gets the server's refusal, or the made-up one.
      return message;
    }
    // A type the contract does not list is a fault, not an ignored frame.
    default: {
      console.error('Bot-vs-bot WS: unknown outbound type', type);
      const fault = unreadableFrameFault(
        'a message',
        `Its type "${String(type)}" is not one this socket receives.`,
      );

      // The caller gets a fault naming the unknown type.
      return fault;
    }
  }
}

export { parseGameBotVsBotOutbound };
