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
 * `streamFault` with the reason spelled out, never a silent drop; an
 * unreadable `stepRejected` is a fault too, not a made-up refusal.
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
      const parsed = outbound.stepRejected.safeParse(payload);
      if (!parsed.success) {
        console.error('Bot-vs-bot WS: invalid stepRejected', parsed.error);
        const fault = unreadableFrameFault(
          'a step refusal',
          schemaIssuesDetail(parsed.error.issues),
        );

        // The caller gets a fault, not a made-up refusal: the server's answer
        // could not be read, so nothing says the step played nothing.
        return fault;
      }
      const message: GameBotVsBotOutbound = {
        type: 'stepRejected',
        payload: parsed.data,
      };

      // The caller gets the server's own reason for the refusal.
      return message;
    }
    // The whole game in this socket's view, sent on connect and on request.
    case 'gameRecord': {
      const parsed = outbound.gameRecord.safeParse(payload);
      if (!parsed.success) {
        console.error('Bot-vs-bot WS: invalid gameRecord', parsed.error);
        const fault = unreadableFrameFault(
          "the game's record",
          schemaIssuesDetail(parsed.error.issues),
        );

        // The caller gets a fault, not a record with holes in it.
        return fault;
      }
      const message: GameBotVsBotOutbound = {
        type: 'gameRecord',
        payload: parsed.data,
      };

      // The caller gets the game to replace the table's with.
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
