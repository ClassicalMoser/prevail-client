import { cardListHeading } from '@application';
import type { CardListGroup, CardListMark } from '@application';
import type { PublishedCardKind } from '@interface/lib';
import type { JSX } from 'solid-js';
import { FiguresCell, PhraseCell, StatHalf } from './card-list-marks';

/*
 * A card list is two columns: the card, and its action, alone at the right
 * and centred. The card's facts are laid out in named areas, one fixed
 * layout per kind of card, with every width a step of the spacing scale, so
 * rows line up. Headings show only where the list is wide, on one line.
 *
 * A command card is its identity (name, initiative, commit, cost) and its
 * effects (command, round effect, support), which travel together.
 * - Wide: one line; the headings name each column
 * - From split: identity on the first line, the three effects side by side
 *   on the second
 * - Narrowest: identity, then command, round effect, and support, a line each
 * Below wide, a fact that would not say what it is carries its lead word.
 *
 * A unit card is its name, traits, stats, copies (in an army), and cost. Its
 * stats are two halves of four, offense and defense, that never break; when
 * they must wrap, they wrap between the halves.
 * - Wide: one line
 * - Below: name and cost, then traits, then stats
 */
const layouts: Record<PublishedCardKind, string> = {
  command:
    "grid-cols-[minmax(0,1fr)_--spacing(8)_--spacing(24)_--spacing(16)] [grid-template-areas:'name_initiative_commit_cost'_'effects_effects_effects_effects'] @wide:grid-cols-[--spacing(40)_--spacing(20)_--spacing(16)_minmax(0,1fr)_--spacing(12)] @wide:[grid-template-areas:'name_initiative_commit_effects_cost']",
  unit: "grid-cols-[minmax(0,1fr)_auto_--spacing(16)] [grid-template-areas:'name_count_cost'_'traits_traits_traits'_'stats_stats_stats'] @wide:grid-cols-[--spacing(40)_minmax(0,1fr)_auto_--spacing(16)_--spacing(12)] @wide:[grid-template-areas:'name_traits_stats_count_cost']",
};

const areaClass = 'grid items-center gap-x-4 gap-y-2';
const effectsClass =
  'flex min-w-0 flex-col gap-1.5 @split:grid @split:grid-cols-3 @split:gap-x-5';
const statsClass = 'flex flex-wrap gap-x-5 gap-y-1.5';

/** A command card's facts, in their areas. */
const CommandFacts = (props: {
  marks: readonly CardListMark[];
}): JSX.Element => (
  <>
    <FiguresCell
      marks={props.marks}
      group="initiative"
      class="@wide:justify-center"
    />
    <FiguresCell
      marks={props.marks}
      group="commit"
      class="@wide:justify-center"
    />
    <span style={{ 'grid-area': 'effects' }} class={effectsClass}>
      <PhraseCell marks={props.marks} group="command" />
      <PhraseCell marks={props.marks} group="round" />
      <PhraseCell marks={props.marks} group="support" />
    </span>
    <FiguresCell marks={props.marks} group="cost" class="justify-end" />
  </>
);

/** A unit card's facts, in their areas. */
const UnitFacts = (props: { marks: readonly CardListMark[] }): JSX.Element => (
  <>
    <PhraseCell marks={props.marks} group="traits" placed />
    <span style={{ 'grid-area': 'stats' }} class={statsClass}>
      <StatHalf marks={props.marks} group="offense" />
      <StatHalf marks={props.marks} group="defense" />
    </span>
    <FiguresCell
      marks={props.marks}
      group="count"
      class="@wide:justify-center"
    />
    <FiguresCell marks={props.marks} group="cost" class="justify-end" />
  </>
);

/** A heading over a group, in its area or its place in a wrapper. */
const Heading = (props: {
  group: CardListGroup;
  placed?: boolean;
  class?: string;
}): JSX.Element => (
  <span
    style={props.placed === true ? { 'grid-area': props.group } : {}}
    class={props.class}
  >
    {cardListHeading(props.group).text}
  </span>
);

/** The headings of a kind's layout, each over its facts. */
const headings: Record<PublishedCardKind, () => JSX.Element> = {
  command: () => (
    <>
      <span style={{ 'grid-area': 'name' }}>Name</span>
      <Heading group="initiative" placed class="text-center" />
      <Heading group="commit" placed class="text-center" />
      <span style={{ 'grid-area': 'effects' }} class={effectsClass}>
        <Heading group="command" />
        <Heading group="round" />
        <Heading group="support" />
      </span>
      <Heading group="cost" placed class="text-right" />
    </>
  ),
  unit: () => (
    <>
      <span style={{ 'grid-area': 'name' }}>Name</span>
      <Heading group="traits" placed />
      <span style={{ 'grid-area': 'stats' }} class={statsClass}>
        <Heading group="offense" class="w-48" />
        <Heading group="defense" class="w-48" />
      </span>
      <Heading group="count" placed class="text-center" />
      <Heading group="cost" placed class="text-right" />
    </>
  ),
};

/**
 * The rows of a card list, under their headings where the list is wide. The
 * headings are for the eye: each fact already names itself to assistive
 * technology, so they are hidden from it.
 */
const CardRows = (props: {
  kind: PublishedCardKind;
  listRef?: (element: HTMLUListElement) => void;
  children: JSX.Element;
}): JSX.Element => (
  <div class="@container w-full min-w-0">
    <div class="grid w-full min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-y-1.5">
      <div
        aria-hidden="true"
        class="caps hidden px-3 text-xs text-muted-foreground @wide:col-span-full @wide:grid @wide:grid-cols-subgrid"
      >
        <span class={`${areaClass} ${layouts[props.kind]}`}>
          {headings[props.kind]()}
        </span>
      </div>
      <ul
        ref={props.listRef}
        class="col-span-full grid grid-cols-subgrid gap-y-1.5"
      >
        {props.children}
      </ul>
    </div>
  </div>
);

/**
 * One card in a list: a record of pale hide, dyed weld while its card is
 * pinned. The row's padding belongs to its pin button, which shows the card
 * at full size in the panel it controls; the action stays its own control,
 * alone at the right. The card browser and the army builder both list cards
 * with it, inside `CardRows`.
 */
const CardListRow = (props: {
  kind: PublishedCardKind;
  name: string;
  marks: readonly CardListMark[];
  pinned: boolean;
  /** The id of the panel the pin button opens. */
  controls: string;
  onPin: () => void;
  buttonId?: string;
  buttonRef?: (element: HTMLButtonElement) => void;
  rowRef?: (element: HTMLLIElement) => void;
  action?: JSX.Element;
}): JSX.Element => (
  <li
    ref={props.rowRef}
    class={`raised ground-light texture-leather-30 col-span-full grid grid-cols-subgrid items-center rounded-sm hover:brightness-105 ${props.pinned ? 'bg-weld' : 'bg-leather'}`}
  >
    <button
      type="button"
      id={props.buttonId}
      ref={props.buttonRef}
      class="min-w-0 py-3 pl-3 text-left text-sm"
      aria-expanded={props.pinned}
      aria-controls={props.controls}
      onClick={() => {
        props.onPin();
      }}
    >
      <span class="sr-only">Pin this card at full size. </span>
      <span class={`${areaClass} ${layouts[props.kind]}`}>
        <span
          style={{ 'grid-area': 'name' }}
          class="min-w-0 truncate font-medium"
        >
          {props.name}
        </span>
        {props.kind === 'command' ? (
          <CommandFacts marks={props.marks} />
        ) : (
          <UnitFacts marks={props.marks} />
        )}
      </span>
    </button>
    <div class="flex items-center justify-end px-3 py-3">{props.action}</div>
  </li>
);

export { CardListRow, CardRows };
