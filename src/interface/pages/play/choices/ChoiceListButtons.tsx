import type { PlayChoiceListItem } from '@ports';
import { Button } from '@interface/components';
import { For, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

export function ChoiceListButtons(props: {
  items: Accessor<PlayChoiceListItem[]>;
  onChoiceItem: (id: string) => void;
}): JSX.Element {
  return (
    <Show when={props.items().length > 0}>
      <div class="flex flex-wrap gap-2">
        <For each={props.items()}>
          {(item) => (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => props.onChoiceItem(item.id)}
            >
              {item.label}
            </Button>
          )}
        </For>
      </div>
    </Show>
  );
}
