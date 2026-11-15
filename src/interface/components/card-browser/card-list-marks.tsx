import { cardListHeading } from '@application';
import type { CardListGroup, CardListMark, CardListRole } from '@application';
import { markIconSrc } from '@interface/statIcon';
import { For, Show } from 'solid-js';
import type { JSX } from 'solid-js';

/**
 * How a row draws each mark: initiative is a raised cloth tag; an order (the
 * command) is rubricated, a step larger in minium, as instructions were
 * lettered in red; the rest are
 * muted figures and phrases in Ysabeau, the cost in full ink. The tag has a least
 * height, not a fixed one, so larger text grows it rather than spilling out
 * (UI.md Layout).
 */
function markClass(role: CardListRole): string {
  if (role === 'initiative') {
    return 'raised ground-dark texture-fabric-7 inline-flex min-h-6 min-w-6 shrink-0 items-center justify-center rounded-sm bg-madder px-1.5 font-medium text-sm tabular-nums';
  }
  if (role === 'order') {
    return 'text-base font-medium text-minium';
  }
  if (role === 'detail') {
    return 'text-muted-foreground text-sm';
  }
  if (role === 'cost') {
    return 'text-sm font-medium tabular-nums';
  }
  return 'text-muted-foreground inline-flex shrink-0 items-center gap-1 text-sm tabular-nums';
}

/** One mark: an icon, a figure, or a phrase, read by its label. */
const MarkView = (props: { mark: CardListMark }): JSX.Element => {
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

/** A group's marks, from a row's. */
const marksIn = (
  marks: readonly CardListMark[],
  group: CardListGroup,
): CardListMark[] => marks.filter((mark) => mark.group === group);

/**
 * A group's lead, where the list shows no headings (below wide): the word
 * that says what its facts are, or nothing for facts that say it
 * themselves. The marks' labels already say it to assistive technology.
 */
const Lead = (props: {
  marks: readonly CardListMark[];
  group: CardListGroup;
}): JSX.Element => (
  <span
    aria-hidden="true"
    class="heading text-xs text-muted-foreground @wide:hidden"
  >
    {marksIn(props.marks, props.group).length > 0
      ? (cardListHeading(props.group).lead ?? '')
      : ''}
  </span>
);

/** A group of figures or icons, side by side after its lead. */
const FiguresCell = (props: {
  marks: readonly CardListMark[];
  group: CardListGroup;
  class?: string;
}): JSX.Element => (
  <span class={`flex min-w-0 items-center gap-1.5 ${props.class ?? ''}`}>
    <Lead marks={props.marks} group={props.group} />
    <For each={marksIn(props.marks, props.group)}>
      {(mark) => <MarkView mark={mark} />}
    </For>
  </span>
);

/**
 * A phrase group: its parts, each its marks side by side (a command, its
 * changes, and whom they reach). From wide the group is a column under its
 * heading and each part takes a line of its own. Below wide the group is one
 * line of the effects, its lead in their first column and its parts run
 * together in the second, a separator between them: apart on lines, or
 * together with a separator, never both.
 */
const PhraseCell = (props: {
  marks: readonly CardListMark[];
  group: CardListGroup;
}): JSX.Element => {
  const lines = (): CardListMark[][] => {
    const byLine = new Map<number, CardListMark[]>();
    for (const mark of marksIn(props.marks, props.group)) {
      const line = mark.line ?? 0;
      byLine.set(line, [...(byLine.get(line) ?? []), mark]);
    }
    return [...byLine.entries()]
      .toSorted(([first], [second]) => first - second)
      .map(([, marks]) => marks);
  };
  return (
    <span class="col-span-2 grid grid-cols-subgrid items-center @wide:col-span-1 @wide:block">
      <Lead marks={props.marks} group={props.group} />
      <span class="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 @wide:flex-col @wide:items-start">
        <For each={lines()}>
          {(line, index) => (
            <>
              <Show when={index() > 0}>
                <span
                  aria-hidden="true"
                  class="text-muted-foreground @wide:hidden"
                >
                  ·
                </span>
              </Show>
              <span class="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                <For each={line}>{(mark) => <MarkView mark={mark} />}</For>
              </span>
            </>
          )}
        </For>
      </span>
    </span>
  );
};

/** A unit's traits, under or beside its name, smaller and muted: subordinate to it. */
const TraitsLine = (props: { marks: readonly CardListMark[] }): JSX.Element => (
  <For each={marksIn(props.marks, 'traits')}>
    {(mark) => (
      <span class="text-xs text-muted-foreground">
        <span class="sr-only">{mark.label}</span>
        <span aria-hidden="true">{mark.text}</span>
      </span>
    )}
  </For>
);

/**
 * Half a unit's stats, a cell each, in order: the first four (attack, range,
 * speed, flexibility) or the second (reverse, retreat, rout, morale). Where
 * they sit is the row's layout.
 */
const StatCells = (props: {
  marks: readonly CardListMark[];
  half: 'first' | 'second';
}): JSX.Element => (
  <For
    each={
      props.half === 'first'
        ? marksIn(props.marks, 'stat').slice(0, 4)
        : marksIn(props.marks, 'stat').slice(4)
    }
  >
    {(mark) => (
      <span class="flex justify-center">
        <MarkView mark={mark} />
      </span>
    )}
  </For>
);

export { FiguresCell, PhraseCell, StatCells, TraitsLine };
