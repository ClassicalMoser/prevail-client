import {
  blackInGameWsContract,
  whiteInGameWsContract,
} from '@classicalmoser/prevail-contracts';
import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';
import type { GameSeatOutbound } from '@ports';
import { readFrame } from './readFrame';
import {
  schemaIssuesDetail,
  unreadableFrameFault,
} from './unreadableFrameFault';

type SideContract = typeof whiteInGameWsContract | typeof blackInGameWsContract;

// The contract differs by seat: each side's socket has its own validators, so
// white's frames are read by white's schemas. Callers: `createGameSeatAdapter`
// and `parseGameSeatOutbound`.
function contractForSide(side: PlayerSide): SideContract {
  if (side === 'white') {
    // The caller gets the white seat's socket contract.
    return whiteInGameWsContract;
  }

  // The caller gets the black seat's socket contract.
  return blackInGameWsContract;
}

/**
 * Parse a seat WebSocket text frame into a typed outbound message.
 * Every frame becomes a message: one this client cannot read becomes a
 * `streamFault` with the reason spelled out, never a silent drop; an
 * unreadable `choiceRejected` is a fault too, not a made-up refusal.
 *
 * Boundary: the socket's frame text becomes a typed `GameSeatOutbound`. A frame
 * that fails the seat contract's outbound schema becomes a `streamFault` whose
 * reason keeps the first failing fields; it is also logged. Total: does not
 * throw.
 */
function parseGameSeatOutbound(
  side: PlayerSide,
  raw: string,
): GameSeatOutbound {
  // The envelope first: text that is not `{ type, payload }` JSON is a fault.
  const frame = readFrame(raw);
  if (!frame.read) {
    // The caller gets a `streamFault`; the table shows it.
    return frame.fault;
  }
  const { type, payload } = frame;

  // The payload is checked against the seat contract's `outbound` schema for
  // this message type.
  const outbound = contractForSide(side).validators.outbound;

  switch (type) {
    // The opponent's or this seat's choice, as the server applied it.
    case 'playerChoice': {
      const parsed = outbound.playerChoice.safeParse(payload);
      if (!parsed.success) {
        console.error('Seat WS: invalid playerChoice', parsed.error);
        const fault = unreadableFrameFault(
          'a player choice',
          schemaIssuesDetail(parsed.error.issues),
        );

        // The caller gets a fault, not a dropped event, so the table cannot
        // fall quietly behind the server.
        return fault;
      }
      const message: GameSeatOutbound = {
        type: 'playerChoice',
        payload: parsed.data,
      };

      // The caller gets the choice to fold onto the table's state.
      return message;
    }
    // An effect the engine applied by itself, such as a reveal.
    case 'gameEffect': {
      const parsed = outbound.gameEffect.safeParse(payload);
      if (!parsed.success) {
        console.error('Seat WS: invalid gameEffect', parsed.error);
        const fault = unreadableFrameFault(
          'a game effect',
          schemaIssuesDetail(parsed.error.issues),
        );

        // The caller gets a fault, not a dropped effect.
        return fault;
      }
      const message: GameSeatOutbound = {
        type: 'gameEffect',
        payload: parsed.data,
      };

      // The caller gets the effect to fold onto the table's state.
      return message;
    }
    // The whole state as this seat may see it (hidden cards stay hidden).
    case 'gameSnapshot': {
      const parsed = outbound.gameSnapshot.safeParse(payload);
      if (parsed.success) {
        const message: GameSeatOutbound = {
          type: 'gameSnapshot',
          payload: parsed.data,
        };

        // The caller gets the state the table takes whole.
        return message;
      }
      // No fallback: a state that fails the schema is surfaced, not painted.
      console.error('Seat WS: invalid gameSnapshot', parsed.error, payload);
      const fault = unreadableFrameFault(
        'a game state',
        schemaIssuesDetail(parsed.error.issues),
      );

      // The caller gets a fault the page shows, never a guessed state.
      return fault;
    }
    // The server refused the choice this seat sent; the player is told why.
    case 'choiceRejected': {
      const parsed = outbound.choiceRejected.safeParse(payload);
      if (!parsed.success) {
        console.error('Seat WS: invalid choiceRejected', parsed.error);

        const fault = unreadableFrameFault(
          'a rejection',
          schemaIssuesDetail(parsed.error.issues),
        );

        // The caller gets a fault, not a made-up refusal: nothing the player
        // did was refused, so there is nothing for them to retry.
        return fault;
      }
      const message: GameSeatOutbound = {
        type: 'choiceRejected',
        payload: parsed.data,
      };

      // The caller gets the server's own reason for the refusal.
      return message;
    }
    // The whole game in this socket's view, sent on connect and on request.
    case 'gameRecord': {
      const parsed = outbound.gameRecord.safeParse(payload);
      if (!parsed.success) {
        console.error('Seat WS: invalid gameRecord', parsed.error);
        const fault = unreadableFrameFault(
          "the game's record",
          schemaIssuesDetail(parsed.error.issues),
        );

        // The caller gets a fault, not a record with holes in it.
        return fault;
      }
      const message: GameSeatOutbound = {
        type: 'gameRecord',
        payload: parsed.data,
      };

      // The caller gets the game to replace the table's with.
      return message;
    }
    // A type the seat contract does not list is a fault, not an ignored frame.
    default: {
      console.error('Seat WS: unknown outbound type', type);
      const fault = unreadableFrameFault(
        'a message',
        `Its type "${String(type)}" is not one this socket receives.`,
      );

      // The caller gets a fault naming the unknown type.
      return fault;
    }
  }
}

export { contractForSide, parseGameSeatOutbound };
