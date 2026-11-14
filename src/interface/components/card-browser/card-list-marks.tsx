import { cardListHeading } from '@application';
import type { CardListGroup, CardListMark, CardListRole } from '@application';
import { markIconSrc } from '@interface/statIcon';
import { For, Show } from 'solid-js';
import type { JSX } from 'solid-js';

/**
 * How a row draws each mark: initiative is a raised cloth tag, the rest
 * muted figures and phrases. The tag has a least height, not a fixed one, so
 * larger text grows it rather than spilling out (UI.md Layout).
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
 * One mark: an icon, a figure, or a phrase, read by its label. Where the
 * list has headings (from `@split`), a stat's icon is its heading's to show,
 * so the row shows only the figure.
 */
const CardListMarkView = (props: { mark: CardListMark }): JSX.Element => {
  const src = (): string | undefined => markIconSrc(props.mark.icon);
  return (
    <span class={markClass(props.mark.role)}>
      <span class="sr-only">{props.mark.label}</span>
      <Show when={src()}>
        {(icon) => (
          <img
            src={icon()}
            alt=""
            class={`size-4 object-contain ${props.mark.role === 'stat' ? '@split:hidden' : ''}`}
          />
        )}
      </Show>
      <Show when={props.mark.text !== ''}>
        <span aria-hidden="true">{props.mark.text}</span>
      </Show>
    </span>
  );
};

/**
 * One group's cell on a row: its marks, wrapping together. A row without the
 * group leaves the cell empty, so the columns still line up. A long group
 * (a phrase) is led by its heading's words where the list has no headings.
 */
const CardListGroupCell = (props: {
  marks: readonly CardListMark[];
  group: CardListGroup;
}): JSX.Element => {
  const heading = (): ReturnType<typeof cardListHeading> =>
    cardListHeading(props.group);
  const marks = (): CardListMark[] =>
    props.marks.filter((mark) => mark.group === props.group);
  return (
    <span
      class={`flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 ${heading().icon === 'none' ? '' : '@split:justify-center'}`}
    >
      <Show when={heading().length === 'long' && marks().length > 0}>
        <span
          aria-hidden="true"
          class="caps text-xs text-muted-foreground @split:hidden"
        >
          {heading().text}
        </span>
      </Show>
      <For each={marks()}>{(mark) => <CardListMarkView mark={mark} />}</For>
    </span>
  );
};

/** A heading's cell: its words, or a stat's icon centred over its figures. */
const CardListHeadingCell = (props: { group: CardListGroup }): JSX.Element => {
  const heading = (): ReturnType<typeof cardListHeading> =>
    cardListHeading(props.group);
  const src = (): string | undefined => markIconSrc(heading().icon);
  return (
    <Show when={src()} fallback={<span>{heading().text}</span>}>
      {(icon) => (
        <span class="flex justify-center" title={heading().text}>
          <img src={icon()} alt="" class="size-4 object-contain" />
        </span>
      )}
    </Show>
  );
};

/** A row's cost. Read by its label, like the other marks. */
const CardListCost = (props: {
  marks: readonly CardListMark[];
}): JSX.Element => (
  <span class="text-right text-sm font-medium tabular-nums whitespace-nowrap">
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

export { CardListCost, CardListGroupCell, CardListHeadingCell };
