import type { CardListGroup, CardListMark, CardListRole } from '@application';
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

/** One mark: an icon, a figure, or a phrase, read by its label. */
const CardListMarkView = (props: { mark: CardListMark }): JSX.Element => {
  const src = (): string | undefined => markIconSrc(props.mark.icon);
  return (
    <span class={markClass(props.mark.role)}>
      <span class="sr-only">{props.mark.label}</span>
      <Show when={src()}>
        {(icon) => <img src={icon()} alt="" class="size-4 object-contain" />}
      </Show>
      <Show when={props.mark.text !== ''}>
        <span aria-hidden="true">{props.mark.text}</span>
      </Show>
    </span>
  );
};

/**
 * A row's facts, one cell per group of the list (`groups`), so each group
 * lines up down the list; a row without a group leaves its cell empty. A
 * group's marks wrap together inside their cell. Each mark is read by its
 * label ("Attack 3"); its icon and figure are hidden from assistive
 * technology so it is not said twice.
 */
const CardListFacts = (props: {
  marks: readonly CardListMark[];
  groups: readonly CardListGroup[];
}): JSX.Element => (
  <For each={props.groups}>
    {(group) => (
      <span class="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
        <For each={props.marks.filter((mark) => mark.group === group)}>
          {(mark) => <CardListMarkView mark={mark} />}
        </For>
      </span>
    )}
  </For>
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

export { CardListCost, CardListFacts };
