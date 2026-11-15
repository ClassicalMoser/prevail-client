/**
 * Whether keyboard focus has fallen to the page itself: nothing is focused, or
 * the document body is. That is where focus lands when the focused control
 * unmounts.
 */
function focusIsLost(): boolean {
  const active = document.activeElement;

  // Nothing focused, or the body: the control the player was on is gone.
  const lost = active === null || active === document.body;

  // The caller learns whether the player has been dropped.
  return lost;
}

/**
 * Give focus a sensible place after an action took the focused control away.
 * UI.md Input: after an action focus is never lost to `<body>`. Focus is moved
 * only when it was lost; a player who is on the board or in a field keeps their
 * place. The move waits a microtask so it runs after Solid has written the DOM
 * that unmounted the control.
 * Called by `PlayChoicePanel`, `PlayActionBar` and `PlayHandStrip`.
 */
function focusIfLost(target: () => HTMLElement | undefined): void {
  queueMicrotask(() => {
    // The player is still somewhere real, so they are not moved.
    if (!focusIsLost()) {
      return;
    }

    // The place named by the caller may itself be gone by now.
    const place = target();
    place?.focus();
  });
}

export { focusIfLost, focusIsLost };
