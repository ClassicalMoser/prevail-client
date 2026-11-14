import { Select as SelectPrimitive } from '@kobalte/core/select';
import { Check, ChevronDown } from 'lucide-solid';
import { Show } from 'solid-js';
import type { JSX } from 'solid-js';
import { cx } from '@interface/lib';

/** One entry in a select. The label is what the reader sees and what type-ahead matches. */
interface SelectChoice<T extends string> {
  readonly value: T;
  readonly label: string;
}

/**
 * Kobalte select. The list is ours, not the platform's: black cloth, lifted
 * over whatever it opens on, so it never reads as another field of the form.
 * Cloth is the least lasting material, so it may lie on any of them. The
 * highlighted row catches the light. The trigger stays pressed while its
 * list is open.
 * The label is Kobalte's, so the trigger is named by its label and its value.
 * A label beside it or a `<label>` around it would be overridden.
 * A select with no visible label passes `aria-label`.
 * The trigger is a strap of black-dyed hide, the same black as its list, with
 * the value lettered light on it. The chevron sits on an iron stud, the
 * fitting that opens it. A field you type into is sunk; this is not one.
 */
interface SelectProps<T extends string> {
  readonly choices: readonly SelectChoice<T>[];
  /** Undefined shows the placeholder. */
  readonly value: T | undefined;
  readonly onChange: (value: T) => void;
  readonly id?: string;
  readonly label?: string;
  readonly 'aria-label'?: string;
  readonly description?: string;
  readonly placeholder?: string;
  readonly size?: 'sm' | 'default';
  readonly disabled?: boolean;
  readonly class?: string;
}

const Select = <T extends string>(props: SelectProps<T>): JSX.Element => {
  const selected = (): SelectChoice<T> | undefined =>
    props.choices.find((choice) => choice.value === props.value);

  return (
    <SelectPrimitive<SelectChoice<T>>
      class={cx('flex flex-col gap-2', props.class)}
      options={[...props.choices]}
      optionValue="value"
      optionTextValue="label"
      value={selected() ?? null}
      onChange={(choice) => {
        if (choice !== null) {
          props.onChange(choice.value);
        }
      }}
      placeholder={props.placeholder}
      disabled={props.disabled}
      disallowEmptySelection
      gutter={4}
      itemComponent={(itemProps) => (
        <SelectPrimitive.Item
          item={itemProps.item}
          // TODO(wrong): the highlighted option is the listbox's only focus cue, a 12% light wash on black cloth, likely short of 3:1. Settle with a stronger catch of light.
          class="relative flex items-center gap-2 py-1.5 pr-8 pl-2.5 text-sm outline-none select-none data-disabled:text-muted-foreground data-highlighted:bg-muted"
        >
          <SelectPrimitive.ItemLabel>
            {itemProps.item.rawValue.label}
          </SelectPrimitive.ItemLabel>
          <SelectPrimitive.ItemIndicator class="absolute right-2.5 inline-flex">
            <Check class="size-4" />
          </SelectPrimitive.ItemIndicator>
        </SelectPrimitive.Item>
      )}
    >
      <Show when={props.label !== undefined}>
        <SelectPrimitive.Label class="text-sm leading-none font-medium select-none">
          {props.label}
        </SelectPrimitive.Label>
      </Show>
      <SelectPrimitive.Trigger
        id={props.id}
        aria-label={props['aria-label']}
        data-size={props.size ?? 'default'}
        class="raised ground-dark texture-leather-15 flex h-9 w-full min-w-0 items-center justify-between gap-2 rounded-md bg-sable py-1 pr-1.5 pl-2.5 text-left text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:text-muted-foreground data-expanded:shadow-none data-expanded:brightness-95 data-[size=sm]:h-8"
      >
        <SelectPrimitive.Value<
          SelectChoice<T>
        > class="truncate data-placeholder-shown:text-muted-foreground">
          {(state) => state.selectedOption().label}
        </SelectPrimitive.Value>
        {/* TODO(wrong): the bronze stud keeps its full colour when the select is disabled; metal-plate's dulling matches only a disabled plate itself. */}
        <SelectPrimitive.Icon class="metal-plate metal-bronze grid size-6 shrink-0 place-items-center rounded-sm">
          <ChevronDown class="size-4" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <Show when={props.description !== undefined}>
        <SelectPrimitive.Description class="text-xs text-muted-foreground">
          {props.description}
        </SelectPrimitive.Description>
      </Show>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content class="lifted ground-dark texture-fabric-15 z-50 min-w-(--kb-popper-anchor-width) rounded-md bg-sable">
          <SelectPrimitive.Listbox class="max-h-72 overflow-y-auto py-1 outline-none" />
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive>
  );
};

export { type SelectChoice, type SelectProps, Select };
