import { useCommandCardEditor, useCurrentUnitCardsQuery } from '@application';
import { CardEditorPage, CommandCardForm } from '@interface/components';
import { useParams } from '@tanstack/solid-router';
import type { JSX } from 'solid-js';

export function CommandCardEditorPage(): JSX.Element {
  const params = useParams({ from: '/admin/command-cards/$cardId' });
  const editor = useCommandCardEditor(() => params().cardId);
  const unitCatalog = useCurrentUnitCardsQuery();

  return (
    <CardEditorPage kind="command" editor={editor}>
      {(card) => (
        <CommandCardForm
          card={card}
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
