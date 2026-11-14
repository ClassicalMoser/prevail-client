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
  if (role === 'cost') {
    return 'text-sm font-medium tabular-nums';
  }
  return 'text-muted-foreground inline-flex shrink-0 items-center gap-1.5 text-sm tabular-nums';
}

/*
 * The room each part of a row takes, by what it holds, in steps of the
 * spacing scale. Every row in a list has the same parts at the same sizes,
 * and none sizes to its content, so all the rows, and the headings over
 * them, wrap at the same points and stay aligned at any width.
 * - The name keeps a set width; a phrase starts from one and shares what is
 *   left, each of its facts on a line of its own
 * - A figure takes one cell (`--spacing(12)`), centred
 * - Figures take a cell each, side by side; when the row is too narrow for
 *   all of them they wrap within their group, still on the same cells
 */
const nameClass = 'min-w-0 shrink-0 basis-40';

const groupClass = (heading: CardListHeading): string => {
  if (heading.kind === 'figure') {
    return 'flex shrink-0 basis-12 justify-center';
  }
  if (heading.kind === 'figures') {
    return 'grid min-w-0 shrink grid-cols-[repeat(auto-fill,--spacing(12))] justify-items-center gap-y-1';
  }
  return 'flex min-w-0 grow basis-48 flex-col gap-0.5';
};

/** A figures group's full width: one cell per slot. */
const groupStyle = (heading: CardListHeading): JSX.CSSProperties =>
  heading.kind === 'figures'
    ? { 'flex-basis': `calc(var(--spacing) * 12 * ${heading.slots})` }
    : {};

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
 * One group's part of a row: its marks, at the group's size. A row without
 * the group leaves the space empty, so the rest still line up. A phrase with
 * a lead word says it where the list has no headings.
 */
const CardListGroupCell = (props: {
  marks: readonly CardListMark[];
  group: CardListGroup;
}): JSX.Element => {
  const heading = (): CardListHeading => cardListHeading(props.group);
  const marks = (): CardListMark[] =>
    props.marks.filter((mark) => mark.group === props.group);
  return (
    <span class={groupClass(heading())} style={groupStyle(heading())}>
      <Show when={heading().lead !== undefined && marks().length > 0}>
        <span
          aria-hidden="true"
          class="text-muted-foreground text-sm @split:hidden"
        >
          {heading().lead}{' '}
        </span>
      </Show>
      <For each={marks()}>{(mark) => <CardListMarkView mark={mark} />}</For>
    </span>
  );
};

/** A group's heading, at the group's size, so it sits over its facts. */
const CardListHeadingCell = (props: { group: CardListGroup }): JSX.Element => {
  const heading = (): CardListHeading => cardListHeading(props.group);
  return (
    <span
      class={`${groupClass(heading())} [grid-template-columns:none]`}
      style={groupStyle(heading())}
    >
      <span class={heading().kind === 'phrase' ? '' : 'w-full text-center'}>
        {heading().text}
      </span>
    </span>
  );
};

export { CardListGroupCell, CardListHeadingCell, nameClass };
