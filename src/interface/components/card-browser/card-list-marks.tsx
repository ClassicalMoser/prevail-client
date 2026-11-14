import type { CardListMark, CardListRole } from '@application';
import { markIconSrc } from '@interface/statIcon';
import { For, Show } from 'solid-js';
import type { JSX } from 'solid-js';

/**
 * How a row draws each mark: initiative is a raised cloth tag, the rest small
 * muted figures. The tag has a least height, not a fixed one, so larger text
 * grows it rather than spilling out (UI.md Layout).
 */
function markClass(role: CardListRole): string {
  if (role === 'initiative') {
    return 'raised ground-dark texture-fabric-7 inline-flex min-h-6 min-w-6 shrink-0 items-center justify-center rounded-sm bg-kermes px-1.5 font-body font-bold text-sm tabular-nums';
  }
  if (role === 'detail') {
    return 'text-muted-foreground text-sm';
  }
  return 'text-muted-foreground inline-flex shrink-0 items-center gap-0.5 text-sm tabular-nums';
}

/**
 * A row's marks other than cost. Each is read by its label ("Attack 3"); the
 * icon and figure are what the eye reads, and are hidden from assistive
 * technology so the mark is not said twice.
 */
const CardListMarks = (props: {
  marks: readonly CardListMark[];
}): JSX.Element => (
  <span class="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
    <For each={props.marks.filter((mark) => mark.role !== 'cost')}>
      {(mark) => {
        const src = markIconSrc(mark.icon);
        return (
          <span class={markClass(mark.role)}>
            <span class="sr-only">{mark.label}</span>
            <Show when={src !== undefined}>
              <img src={src} alt="" class="size-4 object-contain" />
            </Show>
            <Show when={mark.text !== ''}>
              <span aria-hidden="true">{mark.text}</span>
            </Show>
          </span>
        );
      }}
    </For>
  </span>
);

/** A row's cost, at the row's end. Read by its label, like the other marks. */
const CardListCost = (props: {
  marks: readonly CardListMark[];
}): JSX.Element => (
  <span class="shrink-0 text-right text-sm font-medium tabular-nums whitespace-nowrap">
    <For each={props.marks.filter((mark) => mark.role === 'cost')}>
      {(mark) => (
        <>
          <span aria-hidden="true">{mark.text}</span>
          <span class="sr-only">{mark.label}</span>
        </>
      )}
    </For>
  </span>
);

export { CardListCost, CardListMarks };
