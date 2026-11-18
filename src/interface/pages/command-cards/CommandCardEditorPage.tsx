import {
  unitCardQueries,
  useCommandCardEditor,
  useCurrentCardsQuery,
} from '@application';
import { CardEditorPage, CommandCardForm } from '@interface/components';
import { useParams } from '@tanstack/solid-router';
import type { JSX } from 'solid-js';

/**
 * The command card editor: the shared editor page around the command card
 * form. Mounted by `routeTree` at `/command-cards/$cardId`. It calls
 * `useCommandCardEditor` and, for the unit support field, the current unit
 * cards; it hands the form the draft and a change callback.
 */
export function CommandCardEditorPage(): JSX.Element {
  const params = useParams({ from: '/admin/command-cards/$cardId' });
  const editor = useCommandCardEditor(() => params().cardId);
  const unitCatalog = useCurrentCardsQuery(unitCardQueries);

  return (
    <CardEditorPage kind="command" editor={editor}>
      {(card) => (
        <CommandCardForm
          card={card}
          // The form hands back a whole new draft; the editor hook owns the
          // draft and replaces it.
          onChange={(next) => {
            editor.updateDraft(() => next);
          }}
          unitCatalog={() => unitCatalog.data}
          isUnitCatalogLoading={() => unitCatalog.isLoading}
        />
      )}
    </CardEditorPage>
  );
}
