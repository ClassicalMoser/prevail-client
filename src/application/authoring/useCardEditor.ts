import type { CardListItem } from '@classicalmoser/prevail-contracts';
import { createEffect, createSignal } from 'solid-js';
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
  card: T;
  messages: readonly string[];
  notices?: readonly string[];
}

/** What one kind of card brings to the editor. Everything else is the same for every kind. */
interface CardEditorKind<T extends { id: string; name: string }> {
  /** Drafts of this kind by card id, made once at module level so they outlive the page. */
  sessions: CardEditorSessions<T>;
  schema: DraftSchema<T>;
  defaultDraft: (id: string) => T;
  useCatalog: () => UseQueryResult<CardListItem[], Error>;
  useStored: (
    id: Accessor<string | undefined>,
    options: { enabled: Accessor<boolean> },
  ) => UseQueryResult<StoredCardDraft<T>, Error>;
  usePublish: () => UseMutationResult<T, Error, T>;
  usePreview: () => UseMutationResult<string, Error, T>;
  words: {
    catalogMissing: string;
    notFound: string;
    versionMissing: string;
    /** The published face's name when the draft has none. */
    fallbackName: string;
  };
}

interface CardEditor<T> {
  isLoading: Accessor<boolean>;
  loadErrorMessage: Accessor<string | undefined>;
  draft: Accessor<T | undefined>;
  isNewVersion: Accessor<boolean>;
  updateDraft: (updater: (draft: T) => T) => void;
  save: () => void;
  preview: () => void;
  previewSvg: Accessor<string | undefined>;
  previewError: Accessor<string | undefined>;
  validationErrors: Accessor<readonly string[]>;
  /** What the server changed in a stored card to recover it. Empty for a kind that never reports any. */
  notices: Accessor<readonly string[]>;
  publishedFace: Accessor<
    { id: string; version: string; name: string } | undefined
  >;
  publish: UseMutationResult<T, Error, T>;
  previewMutation: UseMutationResult<string, Error, T>;
}

/**
 * A local draft editor for a card loaded by id, of any kind. The catalog
 * decides whether to fetch a published version or seed the kind's default
 * draft. A draft parked in the kind's sessions wins over the server, so
 * leaving the page does not wipe edits.
 */
function useCardEditor<T extends { id: string; name: string }>(
  kind: CardEditorKind<T>,
  cardId: Accessor<string | undefined>,
): CardEditor<T> {
  const { sessions } = kind;
  const catalog = kind.useCatalog();

  const listItem = (): CardListItem | undefined => {
    const resolvedId = cardId();
    if (resolvedId === undefined) {
      return;
    }

    return findCardListItem(catalog.data, resolvedId);
  };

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

    if (catalog.isLoading) {
      setDraft(undefined);
      return;
    }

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

    if (version.isLoading) {
      setDraft(undefined);
      return;
    }

    // The stored card is a rules card. Messages and notices came from the server.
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
    if (current !== undefined) {
      const next = updater(current);
      setDraft(() => next);
      setValidationErrors([]);
      setNotices([]);
      sessions.set(current.id, {
        draft: cloneDraft(next),
        isNewVersion: isNewVersion(),
      });
    }
  };

  const save = (): void => {
    const current = draft();
    if (current === undefined) {
      return;
    }

    const validation = validateCardDraft(kind.schema, current);
    if (!validation.success) {
      setValidationErrors(validation.messages);
      return;
    }

    setValidationErrors([]);
    publish.mutate(validation.data, {
      onSuccess: (saved) => {
        sessions.clear(saved.id);
        setDraft(() => cloneDraft(saved));
        setIsNewVersion(false);
      },
    });
  };

  const preview = (): void => {
    const current = draft();
    if (current === undefined) {
      return;
    }

    const validation = validateCardDraft(kind.schema, current);
    if (!validation.success) {
      setValidationErrors(validation.messages);
      setPreviewError(undefined);
      return;
    }

    setValidationErrors([]);
    setPreviewError(undefined);
    previewMutation.mutate(validation.data, {
      onSuccess: (svg) => {
        setPreviewSvg(svg);
      },
      onError: (error) => {
        setPreviewSvg(undefined);
        setPreviewError(error.message);
      },
    });
  };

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
