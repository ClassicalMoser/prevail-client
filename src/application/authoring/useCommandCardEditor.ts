import { commandCardSchema } from '@classicalmoser/prevail-rules/domain';
import type { CommandCard } from '@classicalmoser/prevail-rules/domain';
import type { Accessor } from 'solid-js';
import {
  useAllCommandCardsQuery,
  useCreateCommandCardVersionMutation,
  usePreviewCommandCardMutation,
  useStoredCommandCardQuery,
} from '@application/queries';
import { defaultCommandCardDraft } from '@authoring';
import { createCardEditorSessions } from './cardEditorSession';
import { useCardEditor } from './useCardEditor';
import type { CardEditor, CardEditorKind } from './useCardEditor';

/** Command cards, as the card editor works on them. */
const commandCardKind: CardEditorKind<CommandCard> = {
  sessions: createCardEditorSessions<CommandCard>(),
  schema: commandCardSchema,
  defaultDraft: defaultCommandCardDraft,
  useCatalog: useAllCommandCardsQuery,
  useStored: useStoredCommandCardQuery,
  usePublish: useCreateCommandCardVersionMutation,
  usePreview: usePreviewCommandCardMutation,
  words: {
    catalogMissing: 'Failed to load command cards.',
    notFound: 'Command card not found.',
    versionMissing: 'Failed to load command card.',
    fallbackName: 'Command card',
  },
};

/** The draft editor for the command card with this id. */
export function useCommandCardEditor(
  cardId: Accessor<string | undefined>,
): CardEditor<CommandCard> {
  // The caller gets the shared editor, set up with the command card's
  // catalog, schema, blank draft and words. Its state is the editor's own.
  return useCardEditor(commandCardKind, cardId);
}
