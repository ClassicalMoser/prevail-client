import { Combobox as ComboboxPrimitive } from '@kobalte/core/combobox';
import type { ComboboxRootItemComponentProps } from '@kobalte/core/combobox';
import { Check, ChevronDown, X } from 'lucide-solid';
import { For, Show } from 'solid-js';
import type { JSX } from 'solid-js';
import { cx } from '@interface/lib';
import { Button } from './button';
import { clothListClass, clothListboxClass, listOptionClass } from './select';
import type { SelectChoice } from './select';

/*
 * Kobalte combobox: a select you can type into, for a list too long to scan,
 * such as every unit card. A field you type into is sunk, so the input is a
 * well; the bronze stud beside it opens the whole list. The list is the
 * select's: black cloth, lifted over whatever it opens on.
 */

/**
 * One option in the list, with a tick on the chosen ones, as the select shows
 * it.
 */
const ComboboxItem = <T extends string>(
  itemProps: ComboboxRootItemComponentProps<SelectChoice<T>>,
): JSX.Element => (
  <ComboboxPrimitive.Item item={itemProps.item} class={listOptionClass}>
    <ComboboxPrimitive.ItemLabel>
      {itemProps.item.rawValue.label}
    </ComboboxPrimitive.ItemLabel>
    <ComboboxPrimitive.ItemIndicator class="absolute right-2.5 inline-flex">
      <Check class="size-4" />
    </ComboboxPrimitive.ItemIndicator>
  </ComboboxPrimitive.Item>
);

/** The label, the well and its stud, the hint, and the list. Shared by both kinds. */
const ComboboxParts = (props: {
  /** The field's name, as the player reads it. */
  label: string;
  /** The input's id. */
  id?: string;
  /** What the input shows while it is empty. */
  placeholder?: string;
  /** A hint under the field. */
  description?: string;
}): JSX.Element => (
  <>
    <ComboboxPrimitive.Label class="field-label">
      {props.label}
    </ComboboxPrimitive.Label>
    {/* The stud opens the whole list for a player who would rather scan */}
    {/* than type. */}
    <ComboboxPrimitive.Control class="flex items-center gap-1">
      <ComboboxPrimitive.Input
        id={props.id}
        placeholder={props.placeholder}
        class="sunk h-9 w-full min-w-0 flex-1 rounded-md px-2.5 py-1 text-sm text-foreground placeholder:text-muted-foreground"
      />
      <ComboboxPrimitive.Trigger class="stud size-8">
        <ComboboxPrimitive.Icon class="inline-flex">
          <ChevronDown class="size-4" />
        </ComboboxPrimitive.Icon>
      </ComboboxPrimitive.Trigger>
    </ComboboxPrimitive.Control>
    <Show when={props.description !== undefined}>
      <ComboboxPrimitive.Description class="field-hint">
        {props.description}
      </ComboboxPrimitive.Description>
    </Show>
    <ComboboxPrimitive.Portal>
      <ComboboxPrimitive.Content class={clothListClass}>
        <ComboboxPrimitive.Listbox class={clothListboxClass} />
      </ComboboxPrimitive.Content>
    </ComboboxPrimitive.Portal>
  </>
);

/** Pick one of many, by typing part of its name or opening the list. */
const Combobox = <T extends string>(props: {
  /** Every option, in the order shown. */
  choices: readonly SelectChoice<T>[];
  /** Undefined shows the placeholder. */
  value: T | undefined;
  /** Called with the value the player picked. */
  onChange: (value: T) => void;
  /** The field's name, as the player reads it. */
  label: string;
  /** The input's id. */
  id?: string;
  /** What the input shows while it is empty. */
  placeholder?: string;
  /** A hint under the field. */
  description?: string;
  /** Extra classes for the whole field. */
  class?: string;
}): JSX.Element => {
  // The choice whose value is current, or none to show the placeholder.
  const selected = (): SelectChoice<T> | null =>
    props.choices.find((choice) => choice.value === props.value) ?? null;

  return (
    <ComboboxPrimitive<SelectChoice<T>>
      class={cx('flex flex-col gap-2', props.class)}
      options={[...props.choices]}
      optionValue="value"
      optionTextValue="label"
      optionLabel="label"
      value={selected()}
      onChange={(choice) => {
        // Clearing the input gives null; the page keeps its value until the
        // player picks another.
        if (choice !== null) {
          props.onChange(choice.value);
        }
      }}
      // Typing "ega" finds "Legion": a name is matched anywhere in it.
      defaultFilter="contains"
      gutter={4}
      itemComponent={ComboboxItem}
    >
      <ComboboxParts
        label={props.label}
        id={props.id}
        placeholder={props.placeholder}
        description={props.description}
      />
    </ComboboxPrimitive>
  );
};

/**
 * Pick any number of many. The input finds and toggles them; the chosen ones
 * are listed under it, each with its own Remove, so they can be read and
 * taken out without opening the list.
 */
const MultiCombobox = <T extends string>(props: {
  /** Every option, in the order shown. */
  choices: readonly SelectChoice<T>[];
  /** The values chosen now. */
  values: readonly T[];
  /** Called with the whole new set after each pick or removal. */
  onChange: (values: T[]) => void;
  /** The field's name, as the player reads it. */
  label: string;
  /** What is listed when nothing is chosen. */
  emptyText: string;
  /** The accessible name of a chosen one's Remove, from application. */
  removeName: (label: string) => string;
  /** The input's id. */
  id?: string;
  /** What the input shows while it is empty. */
  placeholder?: string;
  /** A hint under the field. */
  description?: string;
  /** Extra classes for the whole field. */
  class?: string;
}): JSX.Element => {
  // The chosen options in the list's order, so the readout does not shuffle.
  const chosen = (): SelectChoice<T>[] =>
    props.choices.filter((choice) => props.values.includes(choice.value));

  return (
    <div class={cx('flex flex-col gap-2', props.class)}>
      <ComboboxPrimitive<SelectChoice<T>>
        class="flex flex-col gap-2"
        multiple
        options={[...props.choices]}
        optionValue="value"
        optionTextValue="label"
        optionLabel="label"
        value={chosen()}
        onChange={(choices) => {
          props.onChange(choices.map((choice) => choice.value));
        }}
        defaultFilter="contains"
        // The list stays open after a pick so several can be ticked in a row.
        closeOnSelection={false}
        gutter={4}
        itemComponent={ComboboxItem}
      >
        <ComboboxParts
          label={props.label}
          id={props.id}
          placeholder={props.placeholder}
          description={props.description}
        />
      </ComboboxPrimitive>
      {/* Chosen ones are listed outside the closed list, each with a */}
      {/* Remove, so they can be read and taken out without opening it. */}
      <Show
        when={chosen().length > 0}
        fallback={<p class="field-hint">{props.emptyText}</p>}
      >
        <ul class="flex flex-col gap-1" aria-label={props.label}>
          <For each={chosen()}>
            {(choice) => (
              <li class="flex items-center justify-between gap-2 text-sm">
                <span>{choice.label}</span>
                <Button
                  type="button"
                  variant="bronze"
                  size="icon-xs"
                  aria-label={props.removeName(choice.label)}
                  onClick={() => {
                    props.onChange(
                      props.values.filter((value) => value !== choice.value),
                    );
                  }}
                >
                  <X />
                </Button>
              </li>
            )}
          </For>
        </ul>
      </Show>
    </div>
  );
};

export { Combobox, MultiCombobox };
