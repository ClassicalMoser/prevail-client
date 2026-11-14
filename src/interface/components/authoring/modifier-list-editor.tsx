import { statModifierChoices } from '@application';
import type { Modifier } from '@classicalmoser/prevail-rules/domain';
import { For, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { Button } from '../button';
import { FormField } from '../form-field';
import { Input } from '../input';
import { Select } from '../select';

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
    <div class="flex flex-col gap-3">
      <Show
        when={props.modifiers().length > 0}
        fallback={<p class="text-muted-foreground text-sm">No modifiers.</p>}
      >
        {/* TODO(wrong): rows are divs, not a list, and every row repeats Type, Value, and Remove with no modifier in the name. Whether Remove is iron depends on whether removing a modifier from a draft counts as destroying it. */}
        <For each={props.modifiers()}>
          {(modifier, index) => (
            <div class="raised grid gap-3 p-3 sm:grid-cols-[1fr_1fr_auto]">
              <Select
                label="Type"
                id={`${props.idPrefix}-modifier-type-${index()}`}
                choices={statModifierChoices}
                value={modifier.type}
                onChange={(type) => {
                  updateModifier(index(), { type });
                }}
              />
              <FormField
                label="Value"
                for={`${props.idPrefix}-modifier-value-${index()}`}
              >
                {/* TODO(wrong): UI.md wants Kobalte's number field here, not <input type="number"> with onInput; clearing the field writes Number('') = 0, below its min. Settle with a NumberField primitive. */}
                <Input
                  id={`${props.idPrefix}-modifier-value-${index()}`}
                  type="number"
                  min={-2}
                  max={2}
                  value={modifier.value}
                  onInput={(event) => {
                    updateModifier(index(), {
                      value: Number(event.currentTarget.value),
                    });
                  }}
                />
              </FormField>
              <div class="flex items-end">
                <Button
                  id={removeId(index())}
                  type="button"
                  variant="bronze"
                  size="sm"
                  onClick={() => {
                    removeModifier(index());
                  }}
                >
                  Remove
                </Button>
              </div>
            </div>
          )}
        </For>
      </Show>
      <div>
        <Button
          id={addId()}
          type="button"
          variant="silver"
          size="sm"
          onClick={addModifier}
        >
          Add Modifier
        </Button>
      </div>
    </div>
  );
};
