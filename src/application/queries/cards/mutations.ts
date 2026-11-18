import type { CertificationResults } from '@classicalmoser/prevail-contracts';
import { useMutation, useQueryClient } from '@tanstack/solid-query';
import type { UseMutationResult } from '@tanstack/solid-query';
import type { CardQueryKind } from './cardQueryKind';

/**
 * Start a new card: the server makes an empty draft and answers its
 * id. Invalidates `keys.lists` so the catalog lists it. Called by the
 * card browser's authoring list.
 */
function useCreateEmptyCardMutation<TCard, TRecovered>(
  kind: CardQueryKind<TCard, TRecovered>,
): UseMutationResult<string, Error, void> {
  const catalog = kind.useCatalog();
  const queryClient = useQueryClient();

  return useMutation(
    (): { mutationFn: () => Promise<string>; onSettled: () => void } => ({
      mutationFn: (): Promise<string> => catalog.createDraft(),
      onSettled: (): void => {
        queryClient.invalidateQueries({ queryKey: kind.keys.lists });
      },
    }),
  );
}

/**
 * Save: publish the draft as a new version of the card and answer the
 * saved card. Invalidates `keys.lists` and that card's `detail(id)`, so
 * the catalog and the stored copy are fetched again. Called by the card editor.
 */
function useCreateCardVersionMutation<TCard extends { id: string }, TRecovered>(
  kind: CardQueryKind<TCard, TRecovered>,
): UseMutationResult<TCard, Error, TCard> {
  const catalog = kind.useCatalog();
  const queryClient = useQueryClient();

  return useMutation(
    (): {
      mutationFn: (card: TCard) => Promise<TCard>;
      onSettled: (
        _data: TCard | undefined,
        _error: Error | null,
        card: TCard,
      ) => void;
    } => ({
      mutationFn: (card: TCard): Promise<TCard> => catalog.publishVersion(card),
      onSettled: (_data, _error, card): void => {
        queryClient.invalidateQueries({ queryKey: kind.keys.lists });
        queryClient.invalidateQueries({
          queryKey: kind.keys.detail(card.id),
        });
      },
    }),
  );
}

/**
 * Ask the server to certify the latest versions, and answer what it found.
 * Invalidates `keys.lists`. Called by the card browser's
 * authoring list.
 */
function useCertifyLatestCardVersionsMutation<TCard, TRecovered>(
  kind: CardQueryKind<TCard, TRecovered>,
): UseMutationResult<CertificationResults, Error, void> {
  const catalog = kind.useCatalog();
  const queryClient = useQueryClient();

  return useMutation(
    (): {
      mutationFn: () => Promise<CertificationResults>;
      onSettled: () => void;
    } => ({
      mutationFn: (): Promise<CertificationResults> => catalog.certifyLatest(),
      onSettled: (): void => {
        queryClient.invalidateQueries({ queryKey: kind.keys.lists });
      },
    }),
  );
}

/**
 * Delete every card draft that was started and left empty. Invalidates
 * `keys.lists`. Called by the card browser's authoring
 * list.
 */
function useDeleteEmptyCardsMutation<TCard, TRecovered>(
  kind: CardQueryKind<TCard, TRecovered>,
): UseMutationResult<void, Error, void> {
  const catalog = kind.useCatalog();
  const queryClient = useQueryClient();

  return useMutation(
    (): { mutationFn: () => Promise<void>; onSettled: () => void } => ({
      mutationFn: (): Promise<void> => catalog.deleteEmpty(),
      onSettled: (): void => {
        queryClient.invalidateQueries({ queryKey: kind.keys.lists });
      },
    }),
  );
}

/**
 * Render a draft card as an SVG face without saving it. Changes nothing
 * the server keeps, so it invalidates nothing. Called by the card editor.
 */
function usePreviewCardMutation<TCard, TRecovered>(
  kind: CardQueryKind<TCard, TRecovered>,
): UseMutationResult<string, Error, TCard> {
  const catalog = kind.useCatalog();

  return useMutation((): { mutationFn: (card: TCard) => Promise<string> } => ({
    mutationFn: (card: TCard): Promise<string> => catalog.preview(card),
  }));
}

export {
  useCreateEmptyCardMutation,
  useCreateCardVersionMutation,
  useCertifyLatestCardVersionsMutation,
  useDeleteEmptyCardsMutation,
  usePreviewCardMutation,
};
