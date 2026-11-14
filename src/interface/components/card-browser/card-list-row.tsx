import { cardListHeading, cardListStatName, cardListStats } from '@application';
import type { CardListGroup, CardListMark } from '@application';
import type { PublishedCardKind } from '@interface/lib';
import { For } from 'solid-js';
import type { JSX } from 'solid-js';
import { FiguresCell, PhraseCell, StatCells } from './card-list-marks';

/*
 * A card list is two columns: the card, and its action, alone at the right
 * and centred. The card's facts are laid out in named areas, one fixed
 * layout per kind of card, every width a step of the spacing scale. Headings
 * show only where the list is wide, on one line; below that, a fact that
 * would not say what it is carries its lead word.
 *
 * A command card is its identity (name, initiative, commit, cost) and its
 * effects (command, round effect, support), which travel together.
 * - Wide: one line, each effect a column under its heading
 * - Below: the identity on the first line, initiative and commit beside the
 *   name and the cost at the end; then command, round effect, and support,
 *   a line each, their leads in a column of their own
 *
 * A unit card is its name, traits, stats, army limit, and cost. Its stats
 * are eight cells of one size.
 * - Wide: one line, each stat a column under its own name. The stat columns
 *   range between two sizes, so they give way first; a name too long for its
 *   column breaks at a hyphen
 * - Below: name, limit, and cost; then traits; then the stats, eight across,
 *   or two even rows of four below split
 */
const layouts: Record<PublishedCardKind, string> = {
  command:
    "grid-cols-[minmax(0,max-content)_auto_auto_minmax(0,1fr)_auto] [grid-template-areas:'name_initiative_commit_._cost'_'effects_effects_effects_effects_effects'] @wide:grid-cols-[--spacing(40)_--spacing(20)_--spacing(16)_minmax(0,1fr)_--spacing(12)] @wide:[grid-template-areas:'name_initiative_commit_effects_cost']",
  unit: "grid-cols-[minmax(0,1fr)_auto_auto] [grid-template-areas:'name_limit_cost'_'traits_traits_traits'_'stat_stat_stat'] @wide:grid-cols-[minmax(--spacing(28),1fr)_minmax(--spacing(20),1fr)_repeat(8,minmax(--spacing(10),--spacing(22)))_--spacing(12)_--spacing(12)] @wide:[grid-template-areas:'name_traits_._._._._._._._._limit_cost'] @wide:gap-x-3",
};

const areaClass = 'grid items-center gap-x-4 gap-y-2';
const effectsClass =
  'grid min-w-0 grid-cols-[--spacing(16)_minmax(0,1fr)] gap-x-3 gap-y-1.5 @wide:grid-cols-3 @wide:gap-x-5';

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
    <StatCells marks={props.marks} />
    <FiguresCell
      marks={props.marks}
      group="limit"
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
      <span style={{ 'grid-area': 'effects' }} class="grid grid-cols-3 gap-x-5">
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
      <For each={cardListStats}>
        {(stat) => (
          <span class="text-center hyphens-auto">{cardListStatName(stat)}</span>
        )}
      </For>
      <Heading group="limit" placed class="text-center" />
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
