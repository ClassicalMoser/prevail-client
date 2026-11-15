import { useUnitCardEditor } from '@application';
import { CardEditorPage, UnitCardForm } from '@interface/components';
import { useParams } from '@tanstack/solid-router';
import type { JSX } from 'solid-js';

/**
 * The unit card editor: the shared editor page around the unit card form.
 * Mounted by `routeTree` at `/unit-cards/$cardId`. It calls
 * `useUnitCardEditor` and hands the form the draft and a change callback.
 */
export function UnitCardEditorPage(): JSX.Element {
  const params = useParams({ from: '/admin/unit-cards/$cardId' });
  const editor = useUnitCardEditor(() => params().cardId);

  return (
    <CardEditorPage kind="unit" editor={editor}>
      {(unit) => (
        <UnitCardForm
          unit={unit}
          // The form hands back a whole new draft; the editor hook owns the
          // draft and replaces it.
          onChange={(next) => {
            editor.updateDraft(() => next);
          }}
        />
      )}
    </CardEditorPage>
  );
}
