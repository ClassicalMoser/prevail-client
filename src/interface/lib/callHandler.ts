import type { JSX } from 'solid-js';

/** An event with its current target and target typed, as Solid hands it. */
type HandlerEvent<T, E extends Event> = E & {
  /** The element the handler is attached to. */
  currentTarget: T;
  /** The element the event started on. */
  target: Element;
};

/**
 * Invokes a Solid `EventHandlerUnion` (function or `[fn, arg]` tuple) and
 * returns whether `preventDefault` was called on the event.
 */
// TODO(composition): nothing calls `callHandler`, and `index.ts` does not export it (searched src/). What would settle it: remove it, or use it where a primitive merges a caller's handler with its own.
export function callHandler<T, E extends Event>(
  event: HandlerEvent<T, E>,
  handler: JSX.EventHandlerUnion<T, E> | undefined,
): boolean {
  // No handler was given, so only what is already on the event can answer.
  if (handler === undefined) {
    return event.defaultPrevented;
  }

  // Solid accepts a handler as a function or as a [function, data] pair.
  if (typeof handler === 'function') {
    handler(event);
  } else {
    // BoundEventHandler uses numeric keys, not a tuple (see solid-js JSX types).
    handler[0](handler[1], event);
  }

  // The caller learns whether the handler cancelled the default action.
  return event.defaultPrevented;
}
