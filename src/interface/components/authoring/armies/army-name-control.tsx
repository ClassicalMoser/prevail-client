import { armyDisplayName } from '@application';
import type { Army } from '@classicalmoser/prevail-rules/domain';
import { createSignal, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { Button } from '@interface/components/button';
import { Input } from '@interface/input';

/** The Edit button, which takes focus back when the editor closes. */
const EDIT_NAME_ID = 'army-name-edit';

/** Page title. Edit swaps the visible heading for a field until Done or Cancel. */
const ArmyNameControl = (props: {
  army: Accessor<Army>;
  onSetName: (name: string) => void;
}): JSX.Element => {
  const [editing, setEditing] = createSignal(false);
  const [draftName, setDraftName] = createSignal('');
  let nameInput: HTMLInputElement | undefined;

  const startEdit = (): void => {
    setDraftName(props.army().name);
    setEditing(true);
    queueMicrotask(() => {
      nameInput?.focus();
    });
  };

  // Leaving the editor unmounts the input that had focus; Edit comes back
  // in its place, so focus goes to it rather than to the page.
  const stopEditing = (): void => {
    setEditing(false);
    queueMicrotask(() => {
      document.querySelector<HTMLElement>(`#${EDIT_NAME_ID}`)?.focus();
    });
  };

  const commitName = (): void => {
    props.onSetName(draftName());
    stopEditing();
  };

  const cancelEdit = (): void => {
    stopEditing();
  };

  const rememberNameInput = (element: HTMLInputElement): void => {
    nameInput = element;
  };

  // The heading stays while the name is edited, hidden from the eye, so the
  // page keeps its h1 and its outline.
  return (
    <div class="flex min-w-0 items-center gap-2">
      <h1
        class={editing() ? 'sr-only' : 'font-heading min-w-0 truncate text-lg'}
      >
        {armyDisplayName(props.army())}
      </h1>
      <Show
        when={editing()}
        fallback={
          <Button
            id={EDIT_NAME_ID}
            type="button"
            variant="bronze"
            size="sm"
            onClick={startEdit}
          >
            Edit
          </Button>
        }
      >
        <Input
          id="army-name"
          ref={rememberNameInput}
          class="h-8 w-48 max-w-full"
          value={draftName()}
          aria-label="Army name"
          onInput={(event) => {
            setDraftName(event.currentTarget.value);
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              commitName();
            }
            // Escape is this editor's: kept from the card drawer, which
            // would otherwise close on the same press.
            if (event.key === 'Escape') {
              event.stopPropagation();
              cancelEdit();
            }
          }}
        />
        <Button type="button" variant="silver" size="sm" onClick={commitName}>
          Done
        </Button>
        <Button type="button" variant="bronze" size="sm" onClick={cancelEdit}>
          Cancel
        </Button>
      </Show>
    </div>
  );
};

export { ArmyNameControl };
