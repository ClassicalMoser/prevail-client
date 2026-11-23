import { NumberField as NumberFieldPrimitive } from '@kobalte/core/number-field';
import { Minus, Plus } from 'lucide-solid';
import { Show, createEffect, createSignal, on, untrack } from 'solid-js';
import type { JSX } from 'solid-js';
import { cx } from '@interface/lib';

/** A number as the field shows it: blank for none. */
const fieldText = (value: number | undefined): string =>
  value === undefined ? '' : String(value);

/**
 * Kobalte number field, sized to its number. The number sits in a small well
 * with a bronze stud either side to step it; the keyboard steps it with the
 * arrows, Page Up and Down, Home and End. The studs are for the pointer:
 * Kobalte keeps them out of the tab order, and they are hidden from assistive
 * technology, which reads the input as a spin button that already steps.
 *
 * The draft only ever receives a number. While the field is being typed in,
 * each number it holds is written as typed, even out of range; leaving the
 * field clamps it to its range. A field emptied and left goes back to the
 * last number, unless it has `onClear`, where blank means something (none).
 *
 * `inline` puts the label to the left and the field at the end of its row:
 * a stat sheet, a column of such rows. Otherwise the label sits above.
 */
const NumberField = (props: {
  /** The input's id. Kobalte ties the label and any hint to it. */
  id: string;
  /** The field's name, as the player reads it. */
  label: string;
  /** The number now, or undefined for none. */
  value: number | undefined;
  /** Called with each number the field holds, as it is typed or stepped. */
  onChange: (value: number) => void;
  /** Called when the field is emptied. Without it, blank is not a value. */
  onClear?: () => void;
  /** The least the field accepts; leaving the field clamps up to it. */
  min?: number;
  /** The most the field accepts; leaving the field clamps down to it. */
  max?: number;
  /** A hint under the field. */
  description?: string;
  /** Label to the left and field at the end of the row, for a stat sheet. */
  inline?: boolean;
  /** Keep the label for assistive technology only, where a row's other cells already say what it is. */
  hideLabel?: boolean;
  /** Extra classes for the whole field. */
  class?: string;
}): JSX.Element => {
  // What the field shows, as Kobalte formats it, and the number it parses to
  // (NaN when blank).
  // `untrack` because this seeds the field once: later changes come through
  // the effect below, and re-reading here would reset what the player typed.
  const initial = untrack(() => props.value);
  const [text, setText] = createSignal(fieldText(initial));
  const [shown, setShown] = createSignal(initial ?? Number.NaN);

  // A value set from outside (another control, a reload) replaces what the
  // field shows, unless the field already says that number.
  // This effect keeps the text the player sees in step with a number the page
  // changed; a memo would not do, since the field holds text of its own that
  // the page's number must not overwrite while it is being typed.
  createEffect(
    on(
      () => props.value,
      (value) => {
        const same =
          value === undefined ? Number.isNaN(shown()) : value === shown();
        if (!same) {
          setText(fieldText(value));
          setShown(value ?? Number.NaN);
        }
      },
      { defer: true },
    ),
  );

  const commit = (raw: number): void => {
    setShown(raw);

    // A number: pass it on, once, so a keystroke that changes nothing is not
    // reported.
    if (Number.isFinite(raw)) {
      if (raw !== props.value) {
        props.onChange(raw);
      }
      return;
    }

    // Blank: only a field that lets blank mean something says so.
    if (props.onClear !== undefined && props.value !== undefined) {
      props.onClear();
    }
  };

  const stud = 'stud size-6 [&_svg]:size-3.5';

  // The studs are `aria-hidden` and out of the tab order: the input is a spin
  // button that already steps with the arrow keys, so they are for the mouse.
  return (
    <NumberFieldPrimitive
      class={cx(
        props.inline === true
          ? 'flex flex-wrap items-center justify-between gap-x-3 gap-y-1'
          : 'flex flex-col gap-2',
        props.class,
      )}
      value={text()}
      onChange={setText}
      onRawValueChange={commit}
      minValue={props.min}
      maxValue={props.max}
      formatOptions={{ useGrouping: false, maximumFractionDigits: 0 }}
    >
      <NumberFieldPrimitive.Label
        class={cx('field-label', props.hideLabel === true && 'sr-only')}
      >
        {props.label}
      </NumberFieldPrimitive.Label>
      <div class="flex items-center gap-1">
        <NumberFieldPrimitive.DecrementTrigger aria-hidden="true" class={stud}>
          <Minus />
        </NumberFieldPrimitive.DecrementTrigger>
        <NumberFieldPrimitive.Input
          id={props.id}
          class="sunk h-8 w-11 min-w-0 rounded-sm px-1 text-center text-sm font-medium text-foreground tabular-nums"
          onBlur={() => {
            // Leaving the field empty puts the last number back, since blank
            // is not a value here.
            if (text() === '' && props.onClear === undefined) {
              setText(fieldText(props.value));
              setShown(props.value ?? Number.NaN);
            }
          }}
        />
        <NumberFieldPrimitive.IncrementTrigger aria-hidden="true" class={stud}>
          <Plus />
        </NumberFieldPrimitive.IncrementTrigger>
      </div>
      <Show when={props.description !== undefined}>
        <NumberFieldPrimitive.Description class="field-hint basis-full">
          {props.description}
        </NumberFieldPrimitive.Description>
      </Show>
    </NumberFieldPrimitive>
  );
};

export { NumberField };
