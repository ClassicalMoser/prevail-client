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
  /** The options, in the order shown. */
  readonly choices: readonly SelectChoice<T>[];
  /** Undefined shows the placeholder. */
  readonly value: T | undefined;
  /** Called with the value the player picked. */
  readonly onChange: (value: T) => void;
  /** The trigger's id, for a hint or a test to point at. */
  readonly id?: string;
  /** The visible name. Without one, pass `aria-label`. */
  readonly label?: string;
  /** The name for a select with no visible label, such as a sort. */
  readonly 'aria-label'?: string;
  /** A hint under the trigger. */
  readonly description?: string;
  /** What the trigger shows while no value is chosen. */
  readonly placeholder?: string;
  /** `sm` is the bar's height. */
  readonly size?: 'sm' | 'default';
  /** Stops the player opening the list. */
  readonly disabled?: boolean;
  /** Extra classes for the whole select. */
  readonly class?: string;
}

/**
 * An option in a cloth list, the select's or the combobox's. The highlighted
 * one is a raised band of weld cloth with dark letters.
 */
/** A cloth list, the select's or the combobox's: black cloth lifted over whatever it opens on. */
// TODO(misleading): the header above this one ("An option in a cloth list...") describes `listOptionClass` below, not this constant. What would settle it: move that sentence onto `listOptionClass`.
const clothListClass =
  'lifted ground-dark texture-fabric-15 z-50 min-w-(--kb-popper-anchor-width) rounded-md bg-sable';

/** The scrolling list inside a cloth list. */
const clothListboxClass = 'max-h-72 overflow-y-auto py-1 outline-none';

// TODO(wrong): the highlighted option is shown only by `data-highlighted:bg-weld raised`, and Kobalte moves a virtual focus, so in forced colours (where backgrounds and shadows are replaced) the keyboard highlight is invisible. What would settle it: a system-colour outline on `data-highlighted`.
/** One option row in a cloth list; the highlighted one is raised weld cloth. */
const listOptionClass =
  'relative flex items-center gap-2 py-1.5 pr-8 pl-2.5 text-sm outline-none select-none data-disabled:text-muted-foreground data-highlighted:raised data-highlighted:ground-light data-highlighted:texture-fabric-15 data-highlighted:bg-weld';

/**
 * Pick one of a short list from a strap of black hide. Mounted by the forms,
 * the card browser's bar and the play lobby; it reads `choices` and `value`
 * and calls `onChange`, and holds no value of its own.
 */
const Select = <T extends string>(props: SelectProps<T>): JSX.Element => {
  // The choice whose value is current; Kobalte is told the whole choice.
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
        // `disallowEmptySelection` means a pick is never null, so this guard
        // only satisfies the type Kobalte gives.
        if (choice !== null) {
          props.onChange(choice.value);
        }
      }}
      placeholder={props.placeholder}
      disabled={props.disabled}
      // The player must keep a value: picking the chosen row again does not
      // clear it.
      disallowEmptySelection
      gutter={4}
      itemComponent={(itemProps) => (
        <SelectPrimitive.Item
          item={itemProps.item}
          // The highlighted option is the list's only focus cue, so it is a
          // band of weld-dyed cloth on the black, lettered dark: well past
          // 3:1 against the list. Cloth on cloth, so no permanence is broken.
          class={listOptionClass}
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
        <SelectPrimitive.Label class="field-label">
          {props.label}
        </SelectPrimitive.Label>
      </Show>
      <SelectPrimitive.Trigger
        id={props.id}
        aria-label={props['aria-label']}
        data-size={props.size ?? 'default'}
        class="group/trigger raised ground-dark texture-leather-15 flex h-9 w-full min-w-0 items-center justify-between gap-2 rounded-md bg-sable py-1 pr-1.5 pl-2.5 text-left text-sm disabled:text-muted-foreground data-expanded:shadow-none data-expanded:brightness-95 data-[size=sm]:h-8"
      >
        <SelectPrimitive.Value<
          SelectChoice<T>
        > class="truncate data-placeholder-shown:text-muted-foreground">
          {(state) => state.selectedOption().label}
        </SelectPrimitive.Value>
        {/* A disabled select's stud dulls as a disabled plate does: the plate's own rule matches only the plate. */}
        <SelectPrimitive.Icon class="stud size-6 group-disabled/trigger:brightness-80 group-disabled/trigger:saturate-30">
          <ChevronDown class="size-4" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <Show when={props.description !== undefined}>
        <SelectPrimitive.Description class="field-hint">
          {props.description}
        </SelectPrimitive.Description>
      </Show>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content class={clothListClass}>
          <SelectPrimitive.Listbox class={clothListboxClass} />
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive>
  );
};

export {
  clothListClass,
  clothListboxClass,
  listOptionClass,
  type SelectChoice,
  type SelectProps,
  Select,
};
