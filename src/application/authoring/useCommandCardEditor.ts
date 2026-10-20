import type { CardListItem } from '@classicalmoser/prevail-contracts';
import type { CommandCard } from '@classicalmoser/prevail-rules/domain';
import { createEffect, createSignal } from 'solid-js';
import type { Accessor } from 'solid-js';
import type { UseMutationResult, UseQueryResult } from '@tanstack/solid-query';
import {
  useAllCommandCardsQuery,
  useCreateCommandCardVersionMutation,
  usePreviewCommandCardMutation,
  useStoredCommandCardQuery,
} from '@application/queries';
import { cloneDraft } from './cloneDraft';
import {
  clearCardEditorSession,
  getCardEditorSession,
  setCardEditorSession,
} from './cardEditorSession';
import { defaultCommandCardDraft } from './cardDraftDefaults';
import { findCardListItem } from './findCardListItem';
import {
  cardEditorIsLoading,
  cardEditorLoadError,
  publishedCardFace,
} from './cardEditorLoad';
import { validateCommandCardDraft } from './validateCommandCardDraft';

function useCommandCardEditorState(
  cardId: Accessor<string | undefined>,
  catalog: UseQueryResult<CardListItem[], Error>,
): {
  isLoading: Accessor<boolean>;
  loadErrorMessage: Accessor<string | undefined>;
  draft: Accessor<CommandCard | undefined>;
  isNewVersion: Accessor<boolean>;
  updateDraft: (updater: (card: CommandCard) => CommandCard) => void;
  save: () => void;
  preview: () => void;
  previewSvg: Accessor<string | undefined>;
  previewError: Accessor<string | undefined>;
  validationErrors: Accessor<readonly string[]>;
  notices: Accessor<readonly string[]>;
  publishedFace: Accessor<
    { id: string; version: string; name: string } | undefined
  >;
  publish: UseMutationResult<CommandCard, Error, CommandCard>;
  previewMutation: UseMutationResult<string, Error, CommandCard>;
} {
  const version = useStoredCommandCardQuery(cardId, {
    enabled: () => {
      const resolvedId = cardId();
      if (resolvedId === undefined) {
        return false;
      }

      if (catalog.isLoading) {
        return false;
      }

      const item = findCardListItem(catalog.data, resolvedId);
      return item !== undefined && item.version !== null;
    },
  });
  const publish = useCreateCommandCardVersionMutation();
  const previewMutation = usePreviewCommandCardMutation();
  const [draft, setDraft] = createSignal<CommandCard | undefined>();
  const [isNewVersion, setIsNewVersion] = createSignal(false);
  const [previewSvg, setPreviewSvg] = createSignal<string | undefined>();
  const [previewError, setPreviewError] = createSignal<string | undefined>();
  const [validationErrors, setValidationErrors] = createSignal<
    readonly string[]
  >([]);
  const [notices, setNotices] = createSignal<readonly string[]>([]);

  const listItem = (): CardListItem | undefined => {
    const resolvedId = cardId();
    if (resolvedId === undefined) {
      return;
    }

    return findCardListItem(catalog.data, resolvedId);
  };

  const isLoading = (): boolean => {
    const resolvedId = cardId();
    const hasSession =
      resolvedId !== undefined &&
      getCardEditorSession(resolvedId) !== undefined;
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
      catalogMissingMessage: 'Failed to load command cards.',
      cardId: cardId(),
      catalogLoading: catalog.isLoading,
      listItem: listItem(),
      notFoundMessage: 'Command card not found.',
      versionIsError: version.isError,
      versionErrorMessage: version.error?.message,
      versionMissingMessage: 'Failed to load command card.',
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
    const session = getCardEditorSession<CommandCard>(resolvedId);
    if (session !== undefined) {
      setIsNewVersion(session.isNewVersion);
      setDraft(cloneDraft(session.draft));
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
      setDraft(cloneDraft(defaultCommandCardDraft(resolvedId)));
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

    // The stored card is a rules `CommandCard`. Messages and notices came from the server.
    const loadedVersion = version.data;
    if (loadedVersion !== undefined) {
      setIsNewVersion(loadedVersion.messages.length > 0);
      setDraft(cloneDraft(loadedVersion.card));
      setPreviewSvg(undefined);
      setPreviewError(undefined);
      setValidationErrors(loadedVersion.messages);
      setNotices(loadedVersion.notices);
    }
  });

  const updateDraft = (updater: (card: CommandCard) => CommandCard): void => {
    const current = draft();
    if (current !== undefined) {
      const next = updater(current);
      setDraft(next);
      setValidationErrors([]);
      setNotices([]);
      setCardEditorSession(current.id, {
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

    const validation = validateCommandCardDraft(current);
    if (!validation.success) {
      setValidationErrors(validation.messages);
      return;
    }

    setValidationErrors([]);
    publish.mutate(validation.data, {
      onSuccess: (saved) => {
        clearCardEditorSession(saved.id);
        setDraft(cloneDraft(saved));
        setIsNewVersion(false);
      },
    });
  };

  const preview = (): void => {
    const current = draft();
    if (current === undefined) {
      return;
    }

    const validation = validateCommandCardDraft(current);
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
      fallbackName: 'Command card',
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

/**
 * Local draft editor for a command card loaded by id.
 * Uses the catalog list to decide whether to fetch a version or seed defaults.
 */
export function useCommandCardEditor(
  cardId: Accessor<string | undefined>,
): ReturnType<typeof useCommandCardEditorState> {
  const catalog = useAllCommandCardsQuery();
  return useCommandCardEditorState(cardId, catalog);
}
