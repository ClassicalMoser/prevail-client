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

function contractForSide(side: PlayerSide): SideContract {
  if (side === 'white') {
    return whiteInGameWsContract;
  }
  return blackInGameWsContract;
}

/**
 * Parse a seat WebSocket text frame into a typed outbound message.
 * Every frame becomes a message: one this client cannot read becomes a
 * `streamFault` with the reason spelled out, never a silent drop, and an
 * unreadable choiceRejected becomes a synthetic `choiceRejected`.
 */
function parseGameSeatOutbound(
  side: PlayerSide,
  raw: string,
): GameSeatOutbound {
  const frame = readFrame(raw);
  if (!frame.read) {
    return frame.fault;
  }
  const { type, payload } = frame;
  const outbound = contractForSide(side).validators.outbound;

  switch (type) {
    case 'playerChoice': {
      const parsed = outbound.playerChoice.safeParse(payload);
      if (!parsed.success) {
        console.error('Seat WS: invalid playerChoice', parsed.error);
        const fault = unreadableFrameFault(
          'a player choice',
          schemaIssuesDetail(parsed.error.issues),
        );
        return fault;
      }
      const message: GameSeatOutbound = {
        type: 'playerChoice',
        payload: parsed.data,
      };
      return message;
    }
    case 'gameEffect': {
      const parsed = outbound.gameEffect.safeParse(payload);
      if (!parsed.success) {
        console.error('Seat WS: invalid gameEffect', parsed.error);
        const fault = unreadableFrameFault(
          'a game effect',
          schemaIssuesDetail(parsed.error.issues),
        );
        return fault;
      }
      const message: GameSeatOutbound = {
        type: 'gameEffect',
        payload: parsed.data,
      };
      return message;
    }
    case 'gameSnapshot': {
      const parsed = outbound.gameSnapshot.safeParse(payload);
      if (parsed.success) {
        const message: GameSeatOutbound = {
          type: 'gameSnapshot',
          payload: parsed.data,
        };
        return message;
      }
      // No fallback: a state that fails the schema is surfaced, not painted.
      console.error('Seat WS: invalid gameSnapshot', parsed.error, payload);
      const fault = unreadableFrameFault(
        'a game state',
        schemaIssuesDetail(parsed.error.issues),
      );
      return fault;
    }
    case 'choiceRejected': {
      const parsed = outbound.choiceRejected.safeParse(payload);
      if (!parsed.success) {
        console.error('Seat WS: invalid choiceRejected', parsed.error);
        const message: GameSeatOutbound = {
          type: 'choiceRejected',
          payload: {
            result: false,
            errorReason:
              'Choice rejected (unreadable server payload). You can retry.',
          },
        };
        return message;
      }
      const message: GameSeatOutbound = {
        type: 'choiceRejected',
        payload: parsed.data,
      };
      return message;
    }
    default: {
      console.error('Seat WS: unknown outbound type', type);
      const fault = unreadableFrameFault(
        'a message',
        `Its type "${String(type)}" is not one this socket receives.`,
      );
      return fault;
    }
  }
}

export { contractForSide, parseGameSeatOutbound };
