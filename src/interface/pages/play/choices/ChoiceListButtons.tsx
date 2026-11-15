import type { PlayChoiceListItem } from '@ports';
import { Button } from '@interface/components';
import { For, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

// The player picks one of a short list of named options, such as a melee to
// resolve or a retreat. Mounted by `PlayChoicePanel` for the list-type choices.
// TODO(composition): every option is a silver plate, but MATERIALS.md says
// silver is the one main action in its context; a list of equals reads as many
// main actions (assessment, metalRank).
export function ChoiceListButtons(props: {
  /** The options: an id the session knows and a label in words. */
  items: Accessor<PlayChoiceListItem[]>;
  /** The player picked the option with this id. */
  onChoiceItem: (id: string) => void;
}): JSX.Element {
  return (
    // No options, no row: an empty list leaves no stray container.
    <Show when={props.items().length > 0}>
      {/* The options wrap, so a long list stays reachable in a narrow rail. */}
      <div class="flex flex-wrap gap-2">
        <For each={props.items()}>
          {(item) => (
            <Button
              type="button"
              variant="silver"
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
