import { unitTypeSchema } from '@classicalmoser/prevail-rules/domain';
import type { UnitType } from '@classicalmoser/prevail-rules/domain';
import type { Accessor } from 'solid-js';
import {
  unitCardQueries,
  useAllCardsQuery,
  useCreateCardVersionMutation,
  usePreviewCardMutation,
  useStoredCardQuery,
} from '@application/queries';
import { defaultUnitCardDraft } from '@authoring';
import { createCardEditorSessions } from './cardEditorSession';
import { useCardEditor } from './useCardEditor';
import type { CardEditor, CardEditorKind } from './useCardEditor';

/** Unit cards, as the card editor works on them. */
const unitCardKind: CardEditorKind<UnitType> = {
  sessions: createCardEditorSessions<UnitType>(),
  schema: unitTypeSchema,
  defaultDraft: defaultUnitCardDraft,
  useCatalog: () => useAllCardsQuery(unitCardQueries),
  useStored: (id, options) => useStoredCardQuery(unitCardQueries, id, options),
  usePublish: () => useCreateCardVersionMutation(unitCardQueries),
  usePreview: () => usePreviewCardMutation(unitCardQueries),
  words: {
    catalogMissing: 'Failed to load unit cards.',
    notFound: 'Unit card not found.',
    versionMissing: 'Failed to load unit card.',
    fallbackName: 'Unit card',
  },
};

/** The draft editor for the unit card with this id. */
export function useUnitCardEditor(
  cardId: Accessor<string | undefined>,
): CardEditor<UnitType> {
  // The caller gets the shared editor, set up with the unit card's catalog,
  // schema, blank draft and words. Its state is the editor's own.
  return useCardEditor(unitCardKind, cardId);
}
