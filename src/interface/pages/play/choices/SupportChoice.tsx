import { Button } from '@interface/components';
import type { PlaySupportCategory } from '@ports';
import { For, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

/**
 * Unit-support rail. Each category is a button showing its places filled; the
 * pressed one takes the next unit clicked on the board. Confirm appears only
 * once rules allow assigning to stop.
 */
export function SupportChoice(props: {
  hint: Accessor<string | undefined>;
  categories: Accessor<PlaySupportCategory[]>;
  canConfirm: Accessor<boolean>;
  onSelectCategory: (id: string) => void;
  onConfirm: () => void;
}): JSX.Element {
  return (
    <>
      <For each={props.categories()}>
        {(category) => (
          <Button
            type="button"
            variant={category.active ? 'silver' : 'bronze'}
            aria-pressed={category.active}
            onClick={() => props.onSelectCategory(category.id)}
          >
            {category.label} · {category.filled}/{category.places}
          </Button>
        )}
      </For>
      <Show when={props.hint()}>
        {(hint) => <p class="text-xs text-muted-foreground">{hint()}</p>}
      </Show>
      <Show when={props.canConfirm()}>
        <Button type="button" variant="silver" onClick={props.onConfirm}>
          Confirm support
        </Button>
      </Show>
    </>
  );
}
