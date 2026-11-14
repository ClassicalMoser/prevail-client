import { armyDisplayName } from '@application';
import type { Army } from '@classicalmoser/prevail-rules/domain';
import { createSignal, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { Button } from '@interface/components/button';
import { Input } from '@interface/input';

/** Page title. Edit replaces the heading until Done or Cancel. */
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

  const commitName = (): void => {
    props.onSetName(draftName());
    setEditing(false);
  };

  const cancelEdit = (): void => {
    setEditing(false);
  };

  const rememberNameInput = (element: HTMLInputElement): void => {
    nameInput = element;
  };

  // TODO(wrong): while the name is being edited the page has no h1. Settle whether the input is labelled as the page's heading or a visually hidden h1 stays.
  return (
    <Show
      when={editing()}
      fallback={
        <div class="flex min-w-0 items-center gap-1">
          <h1 class="font-heading min-w-0 truncate text-lg">
            {armyDisplayName(props.army())}
          </h1>
          <Button type="button" variant="bronze" size="sm" onClick={startEdit}>
            Edit
          </Button>
        </div>
      }
    >
      <div class="flex min-w-0 items-center gap-2">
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
            if (event.key === 'Escape') {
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
      </div>
    </Show>
  );
};

export { ArmyNameControl };
