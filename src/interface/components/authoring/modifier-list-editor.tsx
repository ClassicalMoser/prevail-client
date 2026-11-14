import { modifierName, statModifierChoices } from '@application';
import type { Modifier } from '@classicalmoser/prevail-rules/domain';
import { Index, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { Button } from '../button';
import { NumberField } from '../number-field';
import { Select } from '../select';

/**
 * A card's modifiers, one line each: the stat, the change, and Remove. Each
 * line is a fieldset named for its modifier ("Attack +1"), so its controls are
 * read in context without repeating their labels on every line.
 *
 * Lines are kept by position (`Index`), not by object: an edit replaces the
 * modifier object, and keying by object would rebuild the line under the
 * focus being typed into. Remove is bronze: taking a modifier out of a draft
 * is undone by adding it back, so it is not destructive.
 */
export const ModifierListEditor = (props: {
  idPrefix: string;
  modifiers: Accessor<Modifier[]>;
  onChange: (modifiers: Modifier[]) => void;
}): JSX.Element => {
  const updateModifier = (index: number, patch: Partial<Modifier>): void => {
    props.onChange(
      props.modifiers().map((modifier, modifierIndex) => {
        if (modifierIndex !== index) {
          return modifier;
        }
        return {
          type: patch.type === undefined ? modifier.type : patch.type,
          value: patch.value === undefined ? modifier.value : patch.value,
        };
      }),
    );
  };

  const addModifier = (): void => {
    props.onChange([...props.modifiers(), { type: 'attack', value: 1 }]);
  };

  const removeId = (index: number): string =>
    `${props.idPrefix}-modifier-remove-${index}`;
  const addId = (): string => `${props.idPrefix}-modifier-add`;

  // Remove takes its own row, and the button with it. Focus goes to the row
  // that moves up into its place, or to Add when it was the last, rather
  // than falling to the page.
  const removeModifier = (index: number): void => {
    props.onChange(
      props.modifiers().filter((_, modifierIndex) => modifierIndex !== index),
    );
    const nextRemove = `#${CSS.escape(removeId(index))}`;
    const add = `#${CSS.escape(addId())}`;
    queueMicrotask(() => {
      const next =
        document.querySelector<HTMLElement>(nextRemove) ??
        document.querySelector<HTMLElement>(add);
      next?.focus();
    });
  };

  return (
    <div class="flex flex-col gap-2">
      <Show
        when={props.modifiers().length > 0}
        fallback={<p class="text-muted-foreground text-xs">No modifiers.</p>}
      >
        <ul class="flex flex-col gap-2">
          <Index each={props.modifiers()}>
            {(modifier, index) => (
              <li>
                <fieldset class="m-0 flex min-w-0 items-center gap-2 border-0 p-0">
                  <legend class="sr-only">{modifierName(modifier())}</legend>
                  <Select
                    aria-label="Stat"
                    id={`${props.idPrefix}-modifier-type-${index}`}
                    class="min-w-0 flex-1"
                    size="sm"
                    choices={statModifierChoices}
                    value={modifier().type}
                    onChange={(type) => {
                      updateModifier(index, { type });
                    }}
                  />
                  <NumberField
                    hideLabel
                    id={`${props.idPrefix}-modifier-value-${index}`}
                    label="Value"
                    min={-2}
                    max={2}
                    value={modifier().value}
                    onChange={(value) => {
                      updateModifier(index, { value });
                    }}
                  />
                  <Button
                    id={removeId(index)}
                    type="button"
                    variant="bronze"
                    size="sm"
                    onClick={() => {
                      removeModifier(index);
                    }}
                  >
                    Remove
                  </Button>
                </fieldset>
              </li>
            )}
          </Index>
        </ul>
      </Show>
      <div>
        <Button
          id={addId()}
          type="button"
          variant="silver"
          size="sm"
          onClick={addModifier}
        >
          Add modifier
        </Button>
      </div>
    </div>
  );
};
