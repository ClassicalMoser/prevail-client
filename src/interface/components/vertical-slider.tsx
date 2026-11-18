import { Slider as SliderPrimitive } from '@kobalte/core/slider';
import { cx } from '@interface/lib';
import { For } from 'solid-js';
import type { JSX } from 'solid-js';

/**
 * A vertical slider: a slot sunk into its ground, a round bronze knob riding
 * in it, ticks across the slot, and small tags beside it for the marks that
 * matter most. Kobalte gives it its behaviour and its voice: a slider for
 * assistive technology, moved by dragging, a click on the slot, or the arrow
 * keys, Page Up and Down, Home and End. The least value is at the top, so it
 * reads in the order of a list beside it.
 */
const VerticalSlider = (props: {
  /** What the slider moves through, for assistive technology. */
  label: string;
  /** The value now, from 0 to `max`. */
  value: number;
  /** The greatest value, at the bottom. */
  max: number;
  /** Called with each value the slider is moved to. */
  onChange: (value: number) => void;
  /** The value in words, said for it instead of the number. */
  valueText: (value: number) => string;
  /** Values that get a tick across the slot. */
  ticks: readonly number[];
  /** Values that get a tag beside the slot, with the tag's words. */
  tags: readonly { at: number; label: string }[];
  /** Extra classes for the slider. */
  class?: string;
}): JSX.Element => {
  // How far down the slot a value sits, as a share of its length.
  const along = (value: number): string =>
    `${props.max === 0 ? 0 : (value / props.max) * 100}%`;

  return (
    <SliderPrimitive
      orientation="vertical"
      inverted
      minValue={0}
      maxValue={props.max}
      step={1}
      value={[props.value]}
      onChange={([value]) => {
        if (value !== undefined) {
          props.onChange(value);
        }
      }}
      getValueLabel={({ values }) => props.valueText(values[0] ?? 0)}
      aria-label={props.label}
      class={cx('relative flex h-full w-12 justify-end py-3', props.class)}
    >
      {/* The slot, sunk into the hide it is cut in: its own hide, so the */}
      {/* grain lies over the slot's shading and carves it (MATERIALS.md */}
      {/* Light and edges). A click anywhere on it moves the knob there. */}
      <SliderPrimitive.Track class="sunk texture-leather-30 relative mr-2 h-full w-2 rounded-full bg-leather">
        {/* A tick is a scored line across the slot. */}
        <For each={props.ticks}>
          {(tick) => (
            <span
              aria-hidden="true"
              class="pointer-events-none absolute left-1/2 h-px w-4 -translate-x-1/2 bg-muted-foreground"
              style={{ top: along(tick) }}
            />
          )}
        </For>
        {/* A tag is a small strip of dyed hide beside the slot, lettered in */}
        {/* Ysabeau at medium, as a count is (MATERIALS.md Lettering). */}
        <For each={props.tags}>
          {(tag) => (
            <span
              aria-hidden="true"
              class="raised ground-dark texture-leather-30 pointer-events-none absolute right-full mr-2 -translate-y-1/2 rounded-xs bg-woad px-1 font-body text-[0.6rem] leading-tight font-medium text-paper"
              style={{ top: along(tag.at) }}
            >
              {tag.label}
            </span>
          )}
        </For>
        {/* The knob: a round bronze stud, the one part that answers. */}
        {/* Kobalte says the knob's number; the value's words are said instead. */}
        <SliderPrimitive.Thumb
          class="metal-round block size-5 rounded-full [--plate:var(--color-bronze)] left-[calc(50%-0.625rem)]"
          aria-valuetext={props.valueText(props.value)}
        >
          <SliderPrimitive.Input />
        </SliderPrimitive.Thumb>
      </SliderPrimitive.Track>
    </SliderPrimitive>
  );
};

export { VerticalSlider };
