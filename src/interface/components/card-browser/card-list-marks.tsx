import { cardListHeading } from '@application';
import type {
  CardListGroup,
  CardListHeading,
  CardListMark,
  CardListRole,
} from '@application';
import { markIconSrc } from '@interface/statIcon';
import { For, Show } from 'solid-js';
import type { JSX } from 'solid-js';

/**
 * How a row draws each mark: initiative is a raised cloth tag, the rest
 * muted figures and phrases, the cost in full ink. The tag has a least
 * height, not a fixed one, so larger text grows it rather than spilling out
 * (UI.md Layout).
 */
function markClass(role: CardListRole): string {
  if (role === 'initiative') {
    return 'raised ground-dark texture-fabric-7 inline-flex min-h-6 min-w-6 shrink-0 items-center justify-center rounded-sm bg-kermes px-1.5 font-body font-bold text-sm tabular-nums';
  }
  if (role === 'detail') {
    return 'text-muted-foreground text-sm';
  }
  if (role === 'cost') {
    return 'text-sm font-medium tabular-nums';
  }
  return 'text-muted-foreground inline-flex shrink-0 items-center gap-1.5 text-sm tabular-nums';
}

/** One mark: an icon, a figure, or a phrase, read by its label. */
const CardListMarkView = (props: {
  mark: CardListMark;
  class?: string;
}): JSX.Element => {
  const src = (): string | undefined => markIconSrc(props.mark.icon);
  return (
    <span class={`${markClass(props.mark.role)} ${props.class ?? ''}`}>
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

/** A group's marks, from a row's. */
const marksIn = (
  marks: readonly CardListMark[],
  group: CardListGroup,
): CardListMark[] => marks.filter((mark) => mark.group === group);

/**
 * A group's lead, where the list shows no headings (below wide): the word
 * that says what its facts are. Read by the marks' own labels already, so
 * hidden from assistive technology.
 */
const Lead = (props: { heading: CardListHeading }): JSX.Element => (
  <Show when={props.heading.lead}>
    {(lead) => (
      <span
        aria-hidden="true"
        class="caps text-xs text-muted-foreground @wide:hidden"
      >
        {lead()}
      </span>
    )}
  </Show>
);

/**
 * A group of figures or icons, side by side after its lead. Its grid area is
 * the group's name, so the row's layout places it.
 */
const FiguresCell = (props: {
  marks: readonly CardListMark[];
  group: CardListGroup;
  class?: string;
}): JSX.Element => (
  <span
    style={{ 'grid-area': props.group }}
    class={`flex min-w-0 items-center gap-1.5 ${props.class ?? ''}`}
  >
    <Show when={marksIn(props.marks, props.group).length > 0}>
      <Lead heading={cardListHeading(props.group)} />
    </Show>
    <For each={marksIn(props.marks, props.group)}>
      {(mark) => <CardListMarkView mark={mark} />}
    </For>
  </span>
);

/**
 * A phrase group: its facts, each on a line of its own. Below wide it is a
 * line of the effects: its lead in the effects' first column (empty for a
 * phrase that says what it is), its facts in the second. From wide it is a
 * column, under its heading.
 */
const PhraseCell = (props: {
  marks: readonly CardListMark[];
  group: CardListGroup;
  /** Placed by the row's layout under the group's name, rather than in a line of effects. */
  placed?: boolean;
}): JSX.Element => (
  <Show
    when={props.placed !== true}
    fallback={
      <span
        style={{ 'grid-area': props.group }}
        class="flex min-w-0 flex-col gap-0.5"
      >
        <For each={marksIn(props.marks, props.group)}>
          {(mark) => <CardListMarkView mark={mark} />}
        </For>
      </span>
    }
  >
    <span class="col-span-2 grid grid-cols-subgrid items-baseline @wide:col-span-1 @wide:flex @wide:flex-col @wide:gap-0.5">
      <span
        aria-hidden="true"
        class="caps text-xs text-muted-foreground @wide:hidden"
      >
        {marksIn(props.marks, props.group).length > 0
          ? (cardListHeading(props.group).lead ?? '')
          : ''}
      </span>
      <span class="flex min-w-0 flex-col gap-0.5 @wide:contents">
        <For each={marksIn(props.marks, props.group)}>
          {(mark) => <CardListMarkView mark={mark} />}
        </For>
      </span>
    </span>
  </Show>
);

/**
 * A unit's stats: a cell each, all one size. Below wide they are their own
 * line of eight, or two even rows of four where that does not fit; from wide
 * each is a column of the row, under its own heading.
 */
const StatCells = (props: { marks: readonly CardListMark[] }): JSX.Element => (
  <span
    style={{ 'grid-area': 'stat' }}
    class="grid grid-cols-[repeat(4,--spacing(12))] gap-y-1.5 @split:grid-cols-[repeat(8,--spacing(12))] @wide:contents"
  >
    <For each={marksIn(props.marks, 'stat')}>
      {(mark) => <CardListMarkView mark={mark} class="@wide:justify-center" />}
    </For>
  </span>
);

export { FiguresCell, PhraseCell, StatCells };
