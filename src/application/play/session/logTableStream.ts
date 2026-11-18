/* Table socket traffic debug aid — intentional console output. */
/* eslint-disable no-console -- stream logger */
import type { GameState } from '@classicalmoser/prevail-rules/domain';
import type { TableStreamFrame } from '@ports';

/** Which table's socket a line is about: a seat's or a bot-vs-bot watch's. */
type StreamTable = 'seat' | 'watch';

/**
 * The stream log is a development aid: it runs in the dev server and nowhere
 * else, so a production build stays quiet and specs do not print every frame.
 * TODO(composition): this is the one environment read outside infrastructure. If the log is wanted elsewhere (a report, a replay), it becomes a port composition supplies.
 */
const STREAM_LOG_ON = import.meta.env.DEV && import.meta.env.MODE !== 'test';

/** The phase and step a state is in, in a short string for a log line. */
function phaseStepLabel(state: GameState | undefined): string {
  // No state yet, so the log says so rather than naming a phase.
  if (state === undefined) {
    return '(no state)';
  }
  const phaseState = state.currentRoundState.currentPhaseState;
  // The round has not entered a phase (§4.1 not yet begun).
  if (phaseState === 'none') {
    return 'pre-phase';
  }
  return `${phaseState.phase}/${phaseState.step}`;
}

/** A short name for an event or a choice, for a log line. */
function eventHead(payload: unknown): string {
  if (payload === null || typeof payload !== 'object') {
    return typeof payload;
  }
  // The log names an event by whichever of its type fields it carries.
  const eventType = 'eventType' in payload ? payload.eventType : undefined;
  const choiceType = 'choiceType' in payload ? payload.choiceType : undefined;
  const effectType = 'effectType' in payload ? payload.effectType : undefined;
  const parts = [
    typeof eventType === 'string' ? eventType : undefined,
    typeof choiceType === 'string' ? choiceType : undefined,
    typeof effectType === 'string' ? effectType : undefined,
  ].filter((part): part is string => part !== undefined);
  // The name from the fields it had, or a bare 'event'.
  return parts.length > 0 ? parts.join(' ') : 'event';
}

/** Dev aid: print a table's WS traffic and fold outcomes to the browser console. */
function logTableStreamInbound(
  table: StreamTable,
  message: TableStreamFrame,
  fold?: { before: GameState | undefined; after?: GameState; error?: unknown },
): void {
  if (!STREAM_LOG_ON) {
    return;
  }
  switch (message.type) {
    case 'gameSnapshot': {
      const state = message.payload;
      console.log(`[${table} stream] ← snapshot`, {
        phase: phaseStepLabel(state),
        events: state.currentRoundState.events.length,
        initiative: state.currentInitiative,
      });
      break;
    }
    case 'playerChoice':
    case 'gameEffect': {
      console.log(
        `[${table} stream] ← ${message.type}`,
        eventHead(message.payload),
        {
          payload: message.payload,
          phaseBefore: phaseStepLabel(fold?.before),
          phaseAfter:
            fold?.error !== undefined
              ? `fold failed: ${String(fold.error)}`
              : phaseStepLabel(fold?.after),
        },
      );
      break;
    }
    case 'streamFault': {
      console.error(`[${table} stream] ← streamFault`, message.payload.reason);
      break;
    }
    default: {
      break;
    }
  }
}

/**
 * Dev aid: print a frame only one table gets, a seat's or a watch's refusal,
 * as a warning.
 */
function logTableStreamOwnFrame(
  table: StreamTable,
  message: { type: string; payload: unknown },
): void {
  if (!STREAM_LOG_ON) {
    return;
  }
  console.warn(`[${table} stream] ← ${message.type}`, message.payload);
}

/** Dev aid: print a choice the seat sends. */
function logSeatStreamOutbound(choice: unknown): void {
  if (!STREAM_LOG_ON) {
    return;
  }
  console.log('[seat stream] → playerChoice', eventHead(choice), choice);
}

/** Dev aid: print that a table asked for a fresh snapshot. */
function logTableStreamSnapshotRequest(table: StreamTable): void {
  if (!STREAM_LOG_ON) {
    return;
  }
  console.log(`[${table} stream] → requestGameSnapshot`);
}

/** Dev aid: whether a move event produced a replay, and how long it is. */
function logMovePlayback(table: StreamTable, frames: number | undefined): void {
  if (!STREAM_LOG_ON) {
    return;
  }
  if (frames === undefined) {
    console.log(
      `[${table} stream] move replay: none (no movement in progress, empty path, or off-board)`,
    );
    return;
  }
  console.log(`[${table} stream] move replay: ${frames} frames`);
}

export {
  type StreamTable,
  logMovePlayback,
  logSeatStreamOutbound,
  logTableStreamInbound,
  logTableStreamOwnFrame,
  logTableStreamSnapshotRequest,
};
