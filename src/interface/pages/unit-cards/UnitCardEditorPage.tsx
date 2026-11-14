import { useUnitCardEditor } from '@application';
import { CardEditorPage, UnitCardForm } from '@interface/components';
import { useParams } from '@tanstack/solid-router';
import type { JSX } from 'solid-js';

export function UnitCardEditorPage(): JSX.Element {
  const params = useParams({ from: '/admin/unit-cards/$cardId' });
  const editor = useUnitCardEditor(() => params().cardId);

  return (
    <CardEditorPage kind="unit" editor={editor}>
      {(unit) => (
        <UnitCardForm
          unit={unit}
          onChange={(next) => {
            editor.updateDraft(() => next);
          }}
        />
      )}
    </CardEditorPage>
  );
}
