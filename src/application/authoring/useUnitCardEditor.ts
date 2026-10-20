import { unitTypeSchema } from '@classicalmoser/prevail-rules/domain';
import type { CardListItem } from '@classicalmoser/prevail-contracts';
import type { UnitType } from '@classicalmoser/prevail-rules/domain';
import { createEffect, createSignal } from 'solid-js';
import type { Accessor } from 'solid-js';
import type { UseMutationResult, UseQueryResult } from '@tanstack/solid-query';
import {
  useAllUnitCardsQuery,
  useCreateUnitCardVersionMutation,
  usePreviewUnitCardMutation,
  useStoredUnitCardQuery,
} from '@application/queries';
import { cloneDraft } from './cloneDraft';
import {
  clearCardEditorSession,
  getCardEditorSession,
  setCardEditorSession,
} from './cardEditorSession';
import { defaultUnitCardDraft } from './cardDraftDefaults';
import { draftValidationMessages } from './draftValidationMessages';
import { findCardListItem } from './findCardListItem';
import {
  cardEditorIsLoading,
  cardEditorLoadError,
  publishedCardFace,
} from './cardEditorLoad';

function useUnitCardEditorState(
  cardId: Accessor<string | undefined>,
  catalog: UseQueryResult<CardListItem[], Error>,
): {
  isLoading: Accessor<boolean>;
  loadErrorMessage: Accessor<string | undefined>;
  draft: Accessor<UnitType | undefined>;
  isNewVersion: Accessor<boolean>;
  updateDraft: (updater: (unit: UnitType) => UnitType) => void;
  save: () => void;
  preview: () => void;
  previewSvg: Accessor<string | undefined>;
  previewError: Accessor<string | undefined>;
  validationErrors: Accessor<readonly string[]>;
  publishedFace: Accessor<
    { id: string; version: string; name: string } | undefined
  >;
  publish: UseMutationResult<UnitType, Error, UnitType>;
  previewMutation: UseMutationResult<string, Error, UnitType>;
} {
  const version = useStoredUnitCardQuery(cardId, {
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
  const publish = useCreateUnitCardVersionMutation();
  const previewMutation = usePreviewUnitCardMutation();
  const [draft, setDraft] = createSignal<UnitType | undefined>();
  const [isNewVersion, setIsNewVersion] = createSignal(false);
  const [previewSvg, setPreviewSvg] = createSignal<string | undefined>();
  const [previewError, setPreviewError] = createSignal<string | undefined>();
  const [validationErrors, setValidationErrors] = createSignal<
    readonly string[]
  >([]);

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
      catalogMissingMessage: 'Failed to load unit cards.',
      cardId: cardId(),
      catalogLoading: catalog.isLoading,
      listItem: listItem(),
      notFoundMessage: 'Unit card not found.',
      versionIsError: version.isError,
      versionErrorMessage: version.error?.message,
      versionMissingMessage: 'Failed to load unit card.',
    });
    return message;
  };

  createEffect(() => {
    const resolvedId = cardId();

    if (resolvedId === undefined) {
      setDraft(undefined);
      setIsNewVersion(false);
      return;
    }

    // A draft parked in memory wins over the server. Leaving the page must not wipe edits.
    const session = getCardEditorSession<UnitType>(resolvedId);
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

    // Null version means the catalog knows the id and no published unit exists yet.
    if (item.version === null) {
      setIsNewVersion(true);
      setDraft(cloneDraft(defaultUnitCardDraft(resolvedId)));
      setPreviewSvg(undefined);
      setPreviewError(undefined);
      setValidationErrors([]);
      return;
    }

    if (version.isLoading) {
      setDraft(undefined);
      return;
    }

    // The stored card is a rules `UnitType`. Messages came from the server parse.
    const loadedVersion = version.data;
    if (loadedVersion !== undefined) {
      setIsNewVersion(loadedVersion.messages.length > 0);
      setDraft(cloneDraft(loadedVersion.card));
      setPreviewSvg(undefined);
      setPreviewError(undefined);
      setValidationErrors(loadedVersion.messages);
    }
  });

  const updateDraft = (updater: (unit: UnitType) => UnitType): void => {
    const current = draft();
    if (current !== undefined) {
      const next = updater(current);
      setDraft(next);
      setValidationErrors([]);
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

    const parsed = unitTypeSchema.safeParse(current);
    if (!parsed.success) {
      setValidationErrors(draftValidationMessages(parsed.error.issues));
      return;
    }

    setValidationErrors([]);
    publish.mutate(parsed.data, {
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

    const parsed = unitTypeSchema.safeParse(current);
    if (!parsed.success) {
      setValidationErrors(draftValidationMessages(parsed.error.issues));
      setPreviewError(undefined);
      return;
    }

    setValidationErrors([]);
    setPreviewError(undefined);
    previewMutation.mutate(parsed.data, {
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
      fallbackName: 'Unit card',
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
    publishedFace,
    publish,
    previewMutation,
  };
}

/**
 * Local draft editor for a unit card loaded by id.
 * Uses the catalog list to decide whether to fetch a version or seed defaults.
 */
export function useUnitCardEditor(
  cardId: Accessor<string | undefined>,
): ReturnType<typeof useUnitCardEditorState> {
  const catalog = useAllUnitCardsQuery();
  return useUnitCardEditorState(cardId, catalog);
}
