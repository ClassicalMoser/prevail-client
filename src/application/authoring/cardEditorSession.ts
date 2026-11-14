/** In-memory authoring draft for one card id, survives editor page unmount. */
interface CardEditorSession<T> {
  draft: T;
  isNewVersion: boolean;
}

/** One card kind's drafts by card id. */
interface CardEditorSessions<T> {
  get: (cardId: string) => CardEditorSession<T> | undefined;
  set: (cardId: string, session: CardEditorSession<T>) => void;
  clear: (cardId: string) => void;
}

/**
 * A store of drafts for one kind of card. Each editor makes its own at module
 * level, so drafts outlive the page, and the type says what each one holds.
 */
function createCardEditorSessions<T>(): CardEditorSessions<T> {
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
  return store;
}

export {
  type CardEditorSession,
  type CardEditorSessions,
  createCardEditorSessions,
};
