/** In-memory authoring draft for one card id, survives editor page unmount. */
interface CardEditorSession<T> {
  /** The author's unsaved working copy, cloned on the way in and out. */
  draft: T;
  /** Whether Save will publish a new version of an existing card. */
  isNewVersion: boolean;
}

/** One card kind's drafts by card id. */
interface CardEditorSessions<T> {
  /** The parked draft for a card, or undefined when none is parked. */
  get: (cardId: string) => CardEditorSession<T> | undefined;
  /** Park a draft, replacing any parked for that card. */
  set: (cardId: string, session: CardEditorSession<T>) => void;
  /** Drop a card's parked draft, once it has been saved. */
  clear: (cardId: string) => void;
}

/**
 * A store of drafts for one kind of card. Each editor makes its own at module
 * level, so drafts outlive the page, and the type says what each one holds.
 */
// Written only by `useCardEditor` (`set` on each edit, `clear` after a save).
// A parked draft lives until the page is reloaded or the card is saved; it is
// the one draft that outlives its editor, so leaving the page loses nothing.
function createCardEditorSessions<T>(): CardEditorSessions<T> {
  // A plain Map, not a signal: the editor reads it when it seeds a draft and
  // is not meant to redraw when a draft is parked.
  const sessions = new Map<string, CardEditorSession<T>>();
  const store: CardEditorSessions<T> = {
    get: (cardId) => sessions.get(cardId),
    set: (cardId, session) => {
      sessions.set(cardId, session);
    },
    clear: (cardId) => {
      sessions.delete(cardId);
    },
  };
  // The caller gets the get, set and clear for this kind's parked drafts.
  return store;
}

export {
  type CardEditorSession,
  type CardEditorSessions,
  createCardEditorSessions,
};
