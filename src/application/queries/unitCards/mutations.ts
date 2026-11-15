import type { CertificationResults } from '@classicalmoser/prevail-contracts';
import type { UnitType } from '@classicalmoser/prevail-rules/domain';
import { useMutation, useQueryClient } from '@tanstack/solid-query';
import type { UseMutationResult } from '@tanstack/solid-query';
import { useUnitCards } from '@application/serverPortsContext';
import { unitCardKeys } from '../keys';

/**
 * Start a new unit card: the server makes an empty draft and answers its
 * id. Invalidates `unitCardKeys.lists` so the catalog lists it. Called by the
 * card browser's authoring list.
 */
function useCreateEmptyUnitCardMutation(): UseMutationResult<
  string,
  Error,
  void
> {
  const unitCards = useUnitCards();
  const queryClient = useQueryClient();

  return useMutation(
    (): { mutationFn: () => Promise<string>; onSettled: () => void } => ({
      mutationFn: (): Promise<string> => unitCards.createDraft(),
      onSettled: (): void => {
        queryClient.invalidateQueries({ queryKey: unitCardKeys.lists });
      },
    }),
  );
}

/**
 * Save: publish the draft as a new version of the unit card and answer the
 * saved card. Invalidates `unitCardKeys.lists` and that card's `detail(id)`, so
 * the catalog and the stored copy are fetched again. Called by the card editor.
 */
function useCreateUnitCardVersionMutation(): UseMutationResult<
  UnitType,
  Error,
  UnitType
> {
  const unitCards = useUnitCards();
  const queryClient = useQueryClient();

  return useMutation(
    (): {
      mutationFn: (card: UnitType) => Promise<UnitType>;
      onSettled: (
        _data: UnitType | undefined,
        _error: Error | null,
        card: UnitType,
      ) => void;
    } => ({
      mutationFn: (card: UnitType): Promise<UnitType> =>
        unitCards.publishVersion(card),
      onSettled: (_data, _error, card): void => {
        queryClient.invalidateQueries({ queryKey: unitCardKeys.lists });
        queryClient.invalidateQueries({
          queryKey: unitCardKeys.detail(card.id),
        });
      },
    }),
  );
}

/**
 * Ask the server to certify the latest versions, and answer what it found.
 * Invalidates `unitCardKeys.lists`. Called by the card browser's
 * authoring list.
 */
function useCertifyLatestUnitCardVersionsMutation(): UseMutationResult<
  CertificationResults,
  Error,
  void
> {
  const unitCards = useUnitCards();
  const queryClient = useQueryClient();

  return useMutation(
    (): {
      mutationFn: () => Promise<CertificationResults>;
      onSettled: () => void;
    } => ({
      mutationFn: (): Promise<CertificationResults> =>
        unitCards.certifyLatest(),
      onSettled: (): void => {
        queryClient.invalidateQueries({ queryKey: unitCardKeys.lists });
      },
    }),
  );
}

/**
 * Delete every unit card draft that was started and left empty. Invalidates
 * `unitCardKeys.lists`. Called by the card browser's authoring
 * list.
 */
function useDeleteEmptyUnitCardsMutation(): UseMutationResult<
  void,
  Error,
  void
> {
  const unitCards = useUnitCards();
  const queryClient = useQueryClient();

  return useMutation(
    (): { mutationFn: () => Promise<void>; onSettled: () => void } => ({
      mutationFn: (): Promise<void> => unitCards.deleteEmpty(),
      onSettled: (): void => {
        queryClient.invalidateQueries({ queryKey: unitCardKeys.lists });
      },
    }),
  );
}

/**
 * Render a draft unit card as an SVG face without saving it. Changes nothing
 * the server keeps, so it invalidates nothing. Called by the card editor.
 */
function usePreviewUnitCardMutation(): UseMutationResult<
  string,
  Error,
  UnitType
> {
  const unitCards = useUnitCards();

  return useMutation(
    (): { mutationFn: (card: UnitType) => Promise<string> } => ({
      mutationFn: (card: UnitType): Promise<string> => unitCards.preview(card),
    }),
  );
}

export {
  useCreateEmptyUnitCardMutation,
  useCreateUnitCardVersionMutation,
  useCertifyLatestUnitCardVersionsMutation,
  useDeleteEmptyUnitCardsMutation,
  usePreviewUnitCardMutation,
};
