import { Button } from '@interface/components';
import type { PlaySupportCategory } from '@ports';
import { For, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

/**
 * Unit-support rail. Each category is a button showing its places filled; the
 * pressed one takes the next unit clicked on the board. Confirm is enabled only
 * once rules allow assigning to stop.
 */
// TODO(composition): `{label} · {filled}/{places}` is assembled here from three fields, where UI.md says the interface renders the string it is given.
// TODO(composition): the active category is silver beside a silver Confirm, so two plates claim to be the main action (MATERIALS.md Controls; assessment, metalRank).
// TODO(composition): the hint `<p class="text-xs text-muted-foreground">` is repeated in five choices (commit, rout, support, issue command, move unit, ranged); one `ChoiceHint` would hold it.
// Mounted by `PlayChoicePanel` at the unit support check (§10.4).
export function SupportChoice(props: {
  /** What to do next, in words from application. */
  hint: Accessor<string | undefined>;
  /** The support categories the rail offers, each with its fill. */
  categories: Accessor<PlaySupportCategory[]>;
  /** Assigning may stop: every unit the cards can hold is covered. */
  canConfirm: Accessor<boolean>;
  /** The player picked the category the next unit goes into. */
  onSelectCategory: (id: string) => void;
  /** The player confirmed the assignments. */
  onConfirm: () => void;
}): JSX.Element {
  return (
    <>
      {/* The pressed category takes the next unit clicked on the board. */}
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
      {/* Disabled, not hidden: the focused control stays mounted, so focus is
          not lost to the body when the assignment is confirmed. */}
      <Button
        type="button"
        variant="silver"
        disabled={!props.canConfirm()}
        onClick={props.onConfirm}
      >
        Confirm support
      </Button>
    </>
  );
}
