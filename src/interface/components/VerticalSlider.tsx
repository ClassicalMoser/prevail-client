import { Slider as SliderPrimitive } from '@kobalte/core/slider';
import { cx } from '@interface/lib';
import { For, Show } from 'solid-js';
import type { JSX } from 'solid-js';

/**
 * A vertical slider cut into a metal plate, such as a gauge's: a channel down
 * the plate's right side with a silver knob riding in it, and, left of the
 * channel, graduations engraved and numbers engraved beside the marks that
 * matter most. The plate is the host's (`metal-plate` and a face), so the
 * slider can sit in an instrument that also holds other fittings. Its marks
 * are kept a knob's breadth from the plate's ends, so nothing runs off them.
 * A fitting may cap either end of the channel, such as a stop that jumps
 * there.
 * The knob is the control, the main one where it is used, so silver
 * (MATERIALS.md Controls). Kobalte gives it its behaviour and its voice: a
 * slider for assistive technology, moved by dragging, a click on the plate,
 * or the arrow keys, Page Up and Down, Home and End. The least value is at
 * the top, so it reads in the order of a list beside it.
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
  /** Values that get a graduation beside the channel. */
  ticks: readonly number[];
  /** Values that get a number engraved on the plate, with its figures. */
  tags: readonly { at: number; label: string }[];
  /**
   * A fitting at the channel's top end, such as a stop that jumps there. It
   * sits in line with the channel, outside the track, so a click on it does
   * not move the knob.
   */
  atStart?: JSX.Element;
  /** A fitting at the channel's bottom end, as `atStart` is at its top. */
  atEnd?: JSX.Element;
  /** Extra classes for the slider. */
  class?: string;
}): JSX.Element => {
  // With a single value there is nowhere to move: it sits at the far end,
  // where the greatest value would, and the slider is still.
  const single = (): boolean => props.max === 0;
  // How far down the plate a value sits, as a share of its length.
  const along = (value: number): string =>
    `${single() ? 100 : (value / props.max) * 100}%`;
  const tagged = (value: number): boolean =>
    props.tags.some((tag) => tag.at === value);

  return (
    <SliderPrimitive
      orientation="vertical"
      inverted
      minValue={0}
      maxValue={single() ? 1 : props.max}
      step={1}
      value={[single() ? 1 : props.value]}
      disabled={single()}
      onChange={([value]) => {
        if (value !== undefined) {
          props.onChange(value);
        }
      }}
      aria-label={props.label}
      class={cx('flex min-h-0 w-full flex-1 flex-col', props.class)}
    >
      {/* The fittings sit at the channel's ends, centred on it as the */}
      {/* knob is. */}
      <Show when={props.atStart}>
        {(fitting) => (
          <div class="flex w-5 self-end justify-center">{fitting()}</div>
        )}
      </Show>
      {/* The track is the plate's face, inset from its ends by more than */}
      {/* the knob's radius; a click anywhere on it moves the knob. */}
      <SliderPrimitive.Track class="relative my-4 min-h-0 w-full flex-1">
        {/* The channel, cut down the plate's right side, running past the */}
        {/* track's ends to the fittings that cap it. */}
        <span
          aria-hidden="true"
          class="metal-slot metal-bronze-face pointer-events-none absolute -inset-y-4 right-1.5 w-2 rounded-full"
        />
        {/* A graduation is a line engraved on the plate, left of the */}
        {/* channel: a cut in shade with a lit lip below it, longer where a */}
        {/* number is. */}
        <For each={props.ticks}>
          {(tick) => (
            <span
              aria-hidden="true"
              class={cx(
                'pointer-events-none absolute right-4 h-px bg-[color-mix(in_oklab,var(--color-shade)_75%,transparent)] shadow-[0_1px_0_color-mix(in_oklab,var(--color-halo)_55%,transparent)]',
                tagged(tick) ? 'w-2.5' : 'w-1.5',
              )}
              style={{ top: along(tick) }}
            />
          )}
        </For>
        {/* A number is engraved in the plate at its graduation's left, in */}
        {/* the plate's own ink and lip, figures in Ysabeau at medium, as a */}
        {/* count's are (MATERIALS.md Lettering). */}
        <For each={props.tags}>
          {(tag) => (
            <span
              aria-hidden="true"
              class="pointer-events-none absolute left-1.5 -translate-y-1/2 font-body text-[0.6rem] leading-none font-medium tabular-nums"
              style={{ top: along(tag.at) }}
            >
              {tag.label}
            </span>
          )}
        </For>
        {/* The knob, a round silver stud riding in the channel. Kobalte says */}
        {/* its number; the value's words are said instead. */}
        <SliderPrimitive.Thumb
          class="metal-round block size-5 rounded-full left-[calc(100%-1.25rem)]"
          aria-valuetext={props.valueText(props.value)}
        >
          <SliderPrimitive.Input />
        </SliderPrimitive.Thumb>
      </SliderPrimitive.Track>
      <Show when={props.atEnd}>
        {(fitting) => (
          <div class="flex w-5 self-end justify-center">{fitting()}</div>
        )}
      </Show>
    </SliderPrimitive>
  );
};

export { VerticalSlider };
