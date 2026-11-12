import {
  blackInGameWsContract,
  whiteInGameWsContract,
} from '@classicalmoser/prevail-contracts';
import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';
import type { GameSeatOutbound, GameSeatStreamFault } from '@ports';

type SideContract = typeof whiteInGameWsContract | typeof blackInGameWsContract;

function contractForSide(side: PlayerSide): SideContract {
  if (side === 'white') {
    return whiteInGameWsContract;
  }
  return blackInGameWsContract;
}

/** The part of a zod issue the rejection text reads. */
interface SnapshotIssue {
  path: PropertyKey[];
  message: string;
}

/** How many validation issues the rejection text lists before it elides the rest. */
const MAX_LISTED_ISSUES = 3;

/**
 * Build the stream fault for a game snapshot that failed validation.
 * The seat has no state to paint and the player did nothing wrong, so this is
 * a server fault with the reason spelled out: which fields the schema
 * rejected and why.
 *
 * @param issues - The schema issues from the failed parse.
 * @returns A `streamFault` message carrying an explicit reason.
 */
function unreadableSnapshotFault(
  issues: readonly SnapshotIssue[],
): GameSeatStreamFault {
  // List a few issues as "path: message" so the cause is visible, not just the fact.
  const listed = issues
    .slice(0, MAX_LISTED_ISSUES)
    .map((issue) => {
      const path = issue.path.map(String).join('.');
      return `${path === '' ? '(root)' : path}: ${issue.message}`;
    })
    .join('; ');
  const hidden = issues.length - MAX_LISTED_ISSUES;
  const more = hidden > 0 ? ` (+${hidden} more)` : '';
  const message: GameSeatStreamFault = {
    type: 'streamFault',
    payload: {
      reason: `The server sent a game state this client cannot read. ${listed}${more}`,
    },
  };
  return message;
}

function readEnvelope(
  json: unknown,
): { type: unknown; payload: unknown } | undefined {
  if (json === null || typeof json !== 'object') {
    return undefined;
  }
  if (!('type' in json) || !('payload' in json)) {
    return undefined;
  }
  const envelope = { type: json.type, payload: json.payload };
  return envelope;
}

/**
 * Parse a seat WebSocket text frame into a typed outbound message.
 * Undefined when the frame is not usable. An unreadable gameSnapshot becomes a
 * `streamFault` with an explicit reason; an unreadable choiceRejected becomes a
 * synthetic `choiceRejected`.
 */
function parseGameSeatOutbound(
  side: PlayerSide,
  raw: string,
): GameSeatOutbound | undefined {
  let json: unknown = undefined;
  try {
    json = JSON.parse(raw);
  } catch {
    console.error('Seat WS: invalid JSON', raw);
    return undefined;
  }

  const envelope = readEnvelope(json);
  if (envelope === undefined) {
    console.error('Seat WS: envelope missing type/payload', json);
    return undefined;
  }

  const { type, payload } = envelope;
  const outbound = contractForSide(side).validators.outbound;

  switch (type) {
    case 'playerChoice': {
      const parsed = outbound.playerChoice.safeParse(payload);
      if (!parsed.success) {
        console.error('Seat WS: invalid playerChoice', parsed.error);
        return undefined;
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
        return undefined;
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
      const fault = unreadableSnapshotFault(parsed.error.issues);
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
      return undefined;
    }
  }
}

export {
  contractForSide,
  parseGameSeatOutbound,
  readEnvelope,
  unreadableSnapshotFault,
};
