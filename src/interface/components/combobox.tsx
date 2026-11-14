import { Combobox as ComboboxPrimitive } from '@kobalte/core/combobox';
import type { ComboboxRootItemComponentProps } from '@kobalte/core/combobox';
import { Check, ChevronDown, X } from 'lucide-solid';
import { For, Show } from 'solid-js';
import type { JSX } from 'solid-js';
import { cx } from '@interface/lib';
import { Button } from './button';
import type { SelectChoice } from './select';

/*
 * Kobalte combobox: a select you can type into, for a list too long to scan,
 * such as every unit card. A field you type into is sunk, so the input is a
 * well; the bronze stud beside it opens the whole list. The list is the
 * select's: black cloth, lifted over whatever it opens on.
 */

const itemClass =
  'relative flex items-center gap-2 py-1.5 pr-8 pl-2.5 text-sm outline-none select-none data-disabled:text-muted-foreground data-highlighted:bg-muted';

const ComboboxItem = <T extends string>(
  itemProps: ComboboxRootItemComponentProps<SelectChoice<T>>,
): JSX.Element => (
  <ComboboxPrimitive.Item item={itemProps.item} class={itemClass}>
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
  label: string;
  id?: string;
  placeholder?: string;
  description?: string;
}): JSX.Element => (
  <>
    <ComboboxPrimitive.Label class="text-sm leading-none font-medium select-none">
      {props.label}
    </ComboboxPrimitive.Label>
    <ComboboxPrimitive.Control class="flex items-center gap-1">
      <ComboboxPrimitive.Input
        id={props.id}
        placeholder={props.placeholder}
        class="sunk h-9 w-full min-w-0 flex-1 rounded-md px-2.5 py-1 text-sm text-side-black placeholder:text-ink-muted"
      />
      <ComboboxPrimitive.Trigger class="metal-plate metal-bronze grid size-8 shrink-0 place-items-center rounded-sm">
        <ComboboxPrimitive.Icon class="inline-flex">
          <ChevronDown class="size-4" />
        </ComboboxPrimitive.Icon>
      </ComboboxPrimitive.Trigger>
    </ComboboxPrimitive.Control>
    <Show when={props.description !== undefined}>
      <ComboboxPrimitive.Description class="text-xs text-muted-foreground">
        {props.description}
      </ComboboxPrimitive.Description>
    </Show>
    <ComboboxPrimitive.Portal>
      <ComboboxPrimitive.Content class="lifted ground-dark texture-fabric-15 z-50 min-w-(--kb-popper-anchor-width) rounded-md bg-sable">
        <ComboboxPrimitive.Listbox class="max-h-72 overflow-y-auto py-1 outline-none" />
      </ComboboxPrimitive.Content>
    </ComboboxPrimitive.Portal>
  </>
);

/** Pick one of many, by typing part of its name or opening the list. */
const Combobox = <T extends string>(props: {
  choices: readonly SelectChoice<T>[];
  /** Undefined shows the placeholder. */
  value: T | undefined;
  onChange: (value: T) => void;
  label: string;
  id?: string;
  placeholder?: string;
  description?: string;
  class?: string;
}): JSX.Element => {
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
        if (choice !== null) {
          props.onChange(choice.value);
        }
      }}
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
  choices: readonly SelectChoice<T>[];
  values: readonly T[];
  onChange: (values: T[]) => void;
  label: string;
  /** What is listed when nothing is chosen. */
  emptyText: string;
  /** The accessible name of a chosen one's Remove, from application. */
  removeName: (label: string) => string;
  id?: string;
  placeholder?: string;
  description?: string;
  class?: string;
}): JSX.Element => {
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
      <Show
        when={chosen().length > 0}
        fallback={
          <p class="text-xs text-muted-foreground">{props.emptyText}</p>
        }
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
