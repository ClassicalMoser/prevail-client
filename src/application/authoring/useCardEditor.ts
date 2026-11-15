import type { CardListItem } from '@classicalmoser/prevail-contracts';
import { createEffect, createSignal, on } from 'solid-js';
import type { Accessor } from 'solid-js';
import type { UseMutationResult, UseQueryResult } from '@tanstack/solid-query';
import { cloneDraft } from '@utils';
import { validateCardDraft } from '@authoring';
import type { DraftSchema } from '@authoring';
import type { CardEditorSessions } from './cardEditorSession';
import { findCardListItem } from './findCardListItem';
import {
  cardEditorIsLoading,
  cardEditorLoadError,
  publishedCardFace,
} from './cardEditorLoad';

/** A card as the server hands it back for editing: the card, and what it found wrong or changed. */
interface StoredCardDraft<T> {
  /** The stored card, recovered into the current rules shape. */
  card: T;
  /** What the stored card fails to satisfy, shown as the form's errors. */
  messages: readonly string[];
  /** What the server changed to recover the card, shown to the author. */
  notices?: readonly string[];
}

/** What one kind of card brings to the editor. Everything else is the same for every kind. */
interface CardEditorKind<T extends { id: string; name: string }> {
  /** Drafts of this kind by card id, made once at module level so they outlive the page. */
  sessions: CardEditorSessions<T>;
  /** The rules schema a draft must pass before it is saved or previewed. */
  schema: DraftSchema<T>;
  /** The blank draft for a card id the catalog lists with no version. */
  defaultDraft: (id: string) => T;
  /** The catalog of every card of this kind, published or not. */
  useCatalog: () => UseQueryResult<CardListItem[], Error>;
  /** The stored body of a card, fetched only while `enabled` says to. */
  useStored: (
    id: Accessor<string | undefined>,
    options: { enabled: Accessor<boolean> },
  ) => UseQueryResult<StoredCardDraft<T>, Error>;
  /** Save: publishes the draft as a new version of the card. */
  usePublish: () => UseMutationResult<T, Error, T>;
  /** Preview: renders the draft as a card face, without saving it. */
  usePreview: () => UseMutationResult<string, Error, T>;
  /** The kind's own words for each way loading can fail. */
  words: {
    /** Said when the catalog fails without a message. */
    catalogMissing: string;
    /** Said when the catalog has no card with the route's id. */
    notFound: string;
    /** Said when the stored version fails without a message. */
    versionMissing: string;
    /** The published face's name when the draft has none. */
    fallbackName: string;
  };
}

/**
 * What the card editor page reads and calls. Built by `useCardEditor` and
 * handed out by `useCommandCardEditor` and `useUnitCardEditor`.
 */
interface CardEditor<T> {
  /** True while the form has nothing to show yet. */
  isLoading: Accessor<boolean>;
  /** Why the card could not be opened, if it could not. */
  loadErrorMessage: Accessor<string | undefined>;
  /** The author's working copy; undefined until one is seeded. */
  draft: Accessor<T | undefined>;
  /** Whether Save publishes a new version rather than a first one. */
  isNewVersion: Accessor<boolean>;
  /** Replace the draft with the updater's result, parking it as it goes. */
  updateDraft: (updater: (draft: T) => T) => void;
  /** Check the draft and publish it; shows the errors if it is not valid. */
  save: () => void;
  /** Check the draft and render its face; shows the errors if not valid. */
  preview: () => void;
  /** The last rendered face, as SVG. */
  previewSvg: Accessor<string | undefined>;
  /** Why the last preview failed, in the server's words. */
  previewError: Accessor<string | undefined>;
  /** What the draft fails to satisfy, shown under the form. */
  validationErrors: Accessor<readonly string[]>;
  /** What the server changed in a stored card to recover it. Empty for a kind that never reports any. */
  notices: Accessor<readonly string[]>;
  /** The published card's face identity, for the thumbnail; none if unsaved. */
  publishedFace: Accessor<
    { id: string; version: string; name: string } | undefined
  >;
  /** The save mutation, read for pending and failure state. */
  publish: UseMutationResult<T, Error, T>;
  /** The preview mutation, read for pending state. */
  previewMutation: UseMutationResult<string, Error, T>;
}

/**
 * A local draft editor for a card loaded by id, of any kind. The catalog
 * decides whether to fetch a published version or seed the kind's default
 * draft. A draft parked in the kind's sessions wins over the server, so
 * leaving the page does not wipe edits.
 */
// What this hook owns. The draft, the preview face, the preview error, the
// form's validation errors and the server's notices are its signals, written
// only here: by the seeding effect, by `updateDraft`, `save` and `preview`.
// They live as long as the editor page; the parked draft in `sessions` lives
// on after it. The draft is seeded when a card is opened (from the parked
// copy, else the blank draft of a new card, else the stored version), replaced
// when the card or the server's copy changes, and parked on every edit until a
// save clears it. The catalog and stored card stay in the query cache.
function useCardEditor<T extends { id: string; name: string }>(
  kind: CardEditorKind<T>,
  cardId: Accessor<string | undefined>,
): CardEditor<T> {
  const { sessions } = kind;
  const catalog = kind.useCatalog();

  // The catalog's row for the card in the route; it says whether the card is
  // new, published or missing.
  const listItem = (): CardListItem | undefined => {
    const resolvedId = cardId();
    if (resolvedId === undefined) {
      return;
    }

    return findCardListItem(catalog.data, resolvedId);
  };

  // The stored body is fetched only for a card the catalog lists with a
  // version; a new card has no body to fetch.
  const version = kind.useStored(cardId, {
    enabled: () => {
      if (cardId() === undefined || catalog.isLoading) {
        return false;
      }
      const item = listItem();
      return item !== undefined && item.version !== null;
    },
  });
  const publish = kind.usePublish();
  const previewMutation = kind.usePreview();
  const [draft, setDraft] = createSignal<T | undefined>();
  const [isNewVersion, setIsNewVersion] = createSignal(false);
  const [previewSvg, setPreviewSvg] = createSignal<string | undefined>();
  const [previewError, setPreviewError] = createSignal<string | undefined>();
  const [validationErrors, setValidationErrors] = createSignal<
    readonly string[]
  >([]);
  const [notices, setNotices] = createSignal<readonly string[]>([]);

  // The form shows a spinner while this is true. A parked draft counts as
  // loaded, since the author's own copy needs no fetch.
  const isLoading = (): boolean => {
    const resolvedId = cardId();
    const hasSession =
      resolvedId !== undefined && sessions.get(resolvedId) !== undefined;
    const loading = cardEditorIsLoading({
      cardId: resolvedId,
      hasSession,
      catalogLoading: catalog.isLoading,
      listItem: listItem(),
      versionLoading: version.isLoading,
    });
    return loading;
  };

  // The failure the page shows in place of the form, if any.
  const loadErrorMessage = (): string | undefined => {
    const message = cardEditorLoadError({
      catalogIsError: catalog.isError,
      catalogErrorMessage: catalog.error?.message,
      catalogMissingMessage: kind.words.catalogMissing,
      cardId: cardId(),
      catalogLoading: catalog.isLoading,
      listItem: listItem(),
      notFoundMessage: kind.words.notFound,
      versionIsError: version.isError,
      versionErrorMessage: version.error?.message,
      versionMissingMessage: kind.words.versionMissing,
    });
    return message;
  };

  // The preview, its error, the validation errors and the notices are about
  // one card. When the author opens another, they go with the last card, so
  // nothing said about card A is shown on card B. This runs only when the
  // card changes, not on a refetch, and it is created before the effect below
  // so a card's own stored messages land after the reset.
  createEffect(
    on(
      cardId,
      () => {
        setPreviewSvg(undefined);
        setPreviewError(undefined);
        setValidationErrors([]);
        setNotices([]);
      },
      { defer: true },
    ),
  );

  // This effect keeps the author's working copy in step with the card they
  // opened and with what the server holds for it. A memo would not do: the
  // draft is not derived from the server's card, it is a copy the author
  // changes, and `updateDraft` writes to the same signal.
  createEffect(() => {
    const resolvedId = cardId();

    // No route id: the form is idle.
    if (resolvedId === undefined) {
      setDraft(undefined);
      setIsNewVersion(false);
      return;
    }

    // A draft parked in memory wins over the server. Leaving the page must not wipe edits.
    const session = sessions.get(resolvedId);
    if (session !== undefined) {
      setIsNewVersion(session.isNewVersion);
      setDraft(() => cloneDraft(session.draft));
      return;
    }

    // The catalog has not said whether this card exists, so no form yet.
    if (catalog.isLoading) {
      setDraft(undefined);
      return;
    }

    // The catalog does not list the card; the page shows the not-found words.
    const item = listItem();
    if (item === undefined) {
      setDraft(undefined);
      setIsNewVersion(false);
      return;
    }

    // Null version means the catalog knows the id and no published card exists yet.
    if (item.version === null) {
      setIsNewVersion(true);
      setDraft(() => cloneDraft(kind.defaultDraft(resolvedId)));
      setPreviewSvg(undefined);
      setPreviewError(undefined);
      setValidationErrors([]);
      setNotices([]);
      return;
    }

    // The card is published and its body is on its way.
    if (version.isLoading) {
      setDraft(undefined);
      return;
    }

    // The stored card is a rules card. Messages and notices came from the server.
    // A stored card that no longer satisfies the schema opens as a new
    // version with its problems listed, so the author can fix it and save.
    const loadedVersion = version.data;
    if (loadedVersion !== undefined) {
      setIsNewVersion(loadedVersion.messages.length > 0);
      setDraft(() => cloneDraft(loadedVersion.card));
      setPreviewSvg(undefined);
      setPreviewError(undefined);
      setValidationErrors(loadedVersion.messages);
      setNotices(loadedVersion.notices ?? []);
    }
  });

  const updateDraft = (updater: (current: T) => T): void => {
    const current = draft();

    // No draft is open, so there is nothing for an edit to change.
    if (current !== undefined) {
      const next = updater(current);
      setDraft(() => next);

      // The old errors and notices were about the draft before this edit.
      setValidationErrors([]);
      setNotices([]);

      // Park the edit so leaving the page does not lose it.
      sessions.set(current.id, {
        draft: cloneDraft(next),
        isNewVersion: isNewVersion(),
      });
    }
  };

  const save = (): void => {
    const current = draft();

    // No draft is open, so there is nothing to save.
    if (current === undefined) {
      return;
    }

    // A draft that fails the schema is never sent; the author sees why.
    const validation = validateCardDraft(kind.schema, current);
    if (!validation.success) {
      setValidationErrors(validation.messages);
      return;
    }

    setValidationErrors([]);
    publish.mutate(validation.data, {
      onSuccess: (saved) => {
        // The saved card is the server's copy now; the parked draft is stale.
        sessions.clear(saved.id);

        // The answer belongs to the card it was asked about. If the author has
        // opened another card since, that card's draft is left alone.
        if (cardId() !== saved.id) {
          return;
        }
        setDraft(() => cloneDraft(saved));
        setIsNewVersion(false);
      },
    });
  };

  const preview = (): void => {
    const current = draft();

    // No draft is open, so there is no face to render.
    if (current === undefined) {
      return;
    }

    // Only a valid card can be rendered; the author sees what to fix instead.
    const validation = validateCardDraft(kind.schema, current);
    if (!validation.success) {
      setValidationErrors(validation.messages);
      setPreviewError(undefined);
      return;
    }

    setValidationErrors([]);
    setPreviewError(undefined);

    // The face is shown only on the card it was rendered for; a slow reply
    // after the author opened another card is dropped.
    const askedId = current.id;
    previewMutation.mutate(validation.data, {
      onSuccess: (svg) => {
        // Another card is open now; this face is not its own.
        if (cardId() !== askedId) {
          return;
        }
        setPreviewSvg(svg);
      },
      onError: (error) => {
        // Another card is open now; this failure is not about it.
        if (cardId() !== askedId) {
          return;
        }
        setPreviewSvg(undefined);
        setPreviewError(error.message);
      },
    });
  };

  // The identity the thumbnail is fetched by; none for a card never saved.
  const publishedFace = ():
    | { id: string; version: string; name: string }
    | undefined => {
    const face = publishedCardFace({
      item: listItem(),
      draftName: draft()?.name,
      fallbackName: kind.words.fallbackName,
    });
    return face;
  };

  return {
    isLoading,
    loadErrorMessage,
    draft,
    isNewVersion,
    updateDraft,
    save,
    preview,
    previewSvg,
    previewError,
    validationErrors,
    notices,
    publishedFace,
    publish,
    previewMutation,
  };
}

export { type CardEditor, type CardEditorKind, useCardEditor };
