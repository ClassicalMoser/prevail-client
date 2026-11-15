import type { CertificationResults } from '@classicalmoser/prevail-contracts';
import type { CommandCard } from '@classicalmoser/prevail-rules/domain';
import { useMutation, useQueryClient } from '@tanstack/solid-query';
import type { UseMutationResult } from '@tanstack/solid-query';
import { useCommandCards } from '@application/serverPortsContext';
import { commandCardKeys } from '../keys';

/**
 * Start a new command card: the server makes an empty draft and answers its id.
 * Invalidates `commandCardKeys.lists` so the catalog lists it. Called by the
 * card browser's authoring list.
 */
function useCreateEmptyCommandCardMutation(): UseMutationResult<
  string,
  Error,
  void
> {
  const commandCards = useCommandCards();
  const queryClient = useQueryClient();

  return useMutation(
    (): { mutationFn: () => Promise<string>; onSettled: () => void } => ({
      mutationFn: (): Promise<string> => commandCards.createDraft(),
      onSettled: (): void => {
        queryClient.invalidateQueries({ queryKey: commandCardKeys.lists });
      },
    }),
  );
}

/**
 * Save: publish the draft as a new version of the command card and answer the
 * saved card. Invalidates `commandCardKeys.lists` and that card's `detail(id)`,
 * so the catalog and the stored copy are fetched again. Called by the card
 * editor.
 */
function useCreateCommandCardVersionMutation(): UseMutationResult<
  CommandCard,
  Error,
  CommandCard
> {
  const commandCards = useCommandCards();
  const queryClient = useQueryClient();

  return useMutation(
    (): {
      mutationFn: (card: CommandCard) => Promise<CommandCard>;
      onSettled: (
        _data: CommandCard | undefined,
        _error: Error | null,
        card: CommandCard,
      ) => void;
    } => ({
      mutationFn: (card: CommandCard): Promise<CommandCard> =>
        commandCards.publishVersion(card),
      onSettled: (_data, _error, card): void => {
        queryClient.invalidateQueries({ queryKey: commandCardKeys.lists });
        queryClient.invalidateQueries({
          queryKey: commandCardKeys.detail(card.id),
        });
      },
    }),
  );
}

/**
 * Ask the server to certify the latest versions, and answer what it found.
 * Invalidates `commandCardKeys.lists`. Called by the card browser's
 * authoring list.
 */
function useCertifyLatestCommandCardVersionsMutation(): UseMutationResult<
  CertificationResults,
  Error,
  void
> {
  const commandCards = useCommandCards();
  const queryClient = useQueryClient();

  return useMutation(
    (): {
      mutationFn: () => Promise<CertificationResults>;
      onSettled: () => void;
    } => ({
      mutationFn: (): Promise<CertificationResults> =>
        commandCards.certifyLatest(),
      onSettled: (): void => {
        queryClient.invalidateQueries({ queryKey: commandCardKeys.lists });
      },
    }),
  );
}

/**
 * Delete every command card draft that was started and left empty. Invalidates
 * `commandCardKeys.lists`. Called by the card browser's authoring
 * list.
 */
function useDeleteEmptyCommandCardsMutation(): UseMutationResult<
  void,
  Error,
  void
> {
  const commandCards = useCommandCards();
  const queryClient = useQueryClient();

  return useMutation(
    (): { mutationFn: () => Promise<void>; onSettled: () => void } => ({
      mutationFn: (): Promise<void> => commandCards.deleteEmpty(),
      onSettled: (): void => {
        queryClient.invalidateQueries({ queryKey: commandCardKeys.lists });
      },
    }),
  );
}

/**
 * Render a draft command card as an SVG face without saving it. Changes nothing
 * the server keeps, so it invalidates nothing. Called by the card editor.
 */
function usePreviewCommandCardMutation(): UseMutationResult<
  string,
  Error,
  CommandCard
> {
  const commandCards = useCommandCards();

  return useMutation(
    (): { mutationFn: (card: CommandCard) => Promise<string> } => ({
      mutationFn: (card: CommandCard): Promise<string> =>
        commandCards.preview(card),
    }),
  );
}

export {
  useCreateEmptyCommandCardMutation,
  useCreateCommandCardVersionMutation,
  useCertifyLatestCommandCardVersionsMutation,
  useDeleteEmptyCommandCardsMutation,
  usePreviewCommandCardMutation,
};
