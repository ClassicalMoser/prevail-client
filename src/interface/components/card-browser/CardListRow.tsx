import { cardListHeading, cardListStatName, cardListStats } from '@application';
import type { CardListGroup, CardListMark } from '@application';
import { inspectAttributes } from '@interface/lib';
import type { PublishedCardKind } from '@interface/lib';
import { For, Show } from 'solid-js';
import type { JSX } from 'solid-js';
import {
  FiguresCell,
  PhraseCell,
  StatCells,
  TraitsLine,
} from './CardListMarks';

/*
 * A card list: each row is the card's facts, then its action, alone at the
 * right and centred. One layout per kind of card.
 *
 * Where the list is wide it is a table. The list sets the columns and every
 * row, and the headings, are subgrids of them, so a column is as wide as its
 * widest heading or fact and no wider, and the gaps between columns are
 * even. The headings show only here, on one line.
 *
 * Below wide each row lays itself out in named areas, and a fact that would
 * not say what it is carries its lead word. No width here is set by hand:
 * every column and cell is as wide as what it holds. The one breakpoint is
 * the table itself, since headings mean nothing without columns under them.
 *
 * A command card is its identity (name, initiative, commit, cost) and its
 * effects (command, round effect, support), which travel together.
 * - Wide: one line; each effect a column
 * - Below: initiative, commit, and cost beside the name; then
 *   command, round effect, and support a line each, their leads in a column
 *   of their own
 *
 * A unit card is its artwork, first and large, so the eye finds a unit by
 * its picture before its name; then its name, with its traits subordinate
 * to it, its stats, army limit, and cost. The traits sit beside the name where there is room
 * and under it where there is not, before anything else gives way.
 * - Wide: one line; each stat a column under its own name, as wide as that
 *   name needs. A long name hyphenates before the row overflows
 * - Below: the artwork beside both lines; name, limit, and cost; then the
 *   stats, eight across, or two even rows of four when eight do not fit
 */

/** The list's columns where it is wide, the action's last. */
const wideColumns: Record<PublishedCardKind, string> = {
  command:
    '@wide:grid-cols-[minmax(min-content,max-content)_max-content_max-content_repeat(3,minmax(0,1fr))_max-content_auto]',
  unit: '@wide:grid-cols-[max-content_minmax(min-content,1fr)_repeat(8,minmax(min-content,max-content))_max-content_max-content_auto]',
};

/** A row's own layout below wide, by named areas. From wide the row is a subgrid instead. */
const narrowLayout: Record<PublishedCardKind, string> = {
  command:
    "grid grid-cols-[minmax(0,max-content)_auto_auto_auto_minmax(0,1fr)] [grid-template-areas:'name_initiative_commit_cost_.'_'effects_effects_effects_effects_effects'] items-center gap-x-4 gap-y-2 @wide:contents",
  unit: "grid grid-cols-[auto_minmax(0,1fr)_auto_auto] [grid-template-areas:'art_name_limit_cost'_'art_stat_stat_stat'] items-center gap-x-4 gap-y-2 @wide:contents",
};

/** Each part's area below wide; from wide it takes the next column. */
const area = {
  art: '[grid-area:art] @wide:[grid-area:auto]',
  name: '[grid-area:name] @wide:[grid-area:auto]',
  initiative: '[grid-area:initiative] @wide:[grid-area:auto]',
  commit: '[grid-area:commit] @wide:[grid-area:auto]',
  effects: '[grid-area:effects] @wide:[grid-area:auto]',
  limit: '[grid-area:limit] @wide:[grid-area:auto]',
  stat: '[grid-area:stat] @wide:[grid-area:auto]',
  cost: '[grid-area:cost] @wide:[grid-area:auto]',
} as const;

const effectsClass = `${area.effects} grid min-w-0 grid-cols-[max-content_minmax(0,1fr)] gap-x-3 gap-y-1.5 @wide:contents`;
// Two halves of four, the gap within a half the same as between them, so
// the eight read as one even run until there is no room, then wrap between
// the halves. From wide every stat is a column of the table.
const statsClass = `${area.stat} flex flex-wrap gap-x-4 gap-y-1.5 @wide:contents`;
const statHalfClass = 'flex gap-x-4 @wide:contents';

/** A command card's facts. */
const CommandFacts = (props: {
  /** The card's name, already lettered. */
  name: JSX.Element;
  /** The row's marks. */
  marks: readonly CardListMark[];
}): JSX.Element => (
  <span class={narrowLayout.command}>
    <span class={`${area.name} min-w-0`}>{props.name}</span>
    <FiguresCell
      marks={props.marks}
      group="initiative"
      class={`${area.initiative} @wide:justify-center`}
    />
    <FiguresCell
      marks={props.marks}
      group="commit"
      class={`${area.commit} @wide:justify-center`}
    />
    <span class={effectsClass}>
      <PhraseCell marks={props.marks} group="command" />
      <PhraseCell marks={props.marks} group="round" />
      <PhraseCell marks={props.marks} group="support" />
    </span>
    <FiguresCell
      marks={props.marks}
      group="cost"
      class={`${area.cost} @wide:justify-center`}
    />
  </span>
);

/**
 * A unit's artwork at the head of its row. The artwork is bounded only by
 * its own alpha, so it stands bare on the sheet, with no box of its own. Its
 * height is what sizes it, the height of the row's two lines, and its width
 * follows the picture; a little clear space keeps it off the rule and the
 * name. A unit with no artwork shows nothing. The name follows, so the
 * picture is decoration to a screen reader.
 */
const UnitArtwork = (props: {
  /** The unit type's artwork; null for none. */
  imageUrl: string | null;
}): JSX.Element => (
  <Show when={props.imageUrl}>
    {(src) => (
      <img
        src={src()}
        alt=""
        aria-hidden="true"
        loading="lazy"
        class={`${area.art} h-14 w-auto max-w-14 shrink-0 object-contain p-1`}
      />
    )}
  </Show>
);

/** A unit card's facts. */
const UnitFacts = (props: {
  /** The card's name, already lettered. */
  name: JSX.Element;
  /** The unit type's artwork, which leads the row. */
  imageUrl: string | null;
  /** The row's marks. */
  marks: readonly CardListMark[];
}): JSX.Element => (
  <span class={narrowLayout.unit}>
    <UnitArtwork imageUrl={props.imageUrl} />
    <span
      class={`${area.name} flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-0.5`}
    >
      {props.name}
      <TraitsLine marks={props.marks} />
    </span>
    <span class={statsClass}>
      <span class={statHalfClass}>
        <StatCells marks={props.marks} half="first" />
      </span>
      <span class={statHalfClass}>
        <StatCells marks={props.marks} half="second" />
      </span>
    </span>
    <FiguresCell
      marks={props.marks}
      group="limit"
      class={`${area.limit} @wide:justify-center`}
    />
    <FiguresCell
      marks={props.marks}
      group="cost"
      class={`${area.cost} justify-end @wide:justify-center`}
    />
  </span>
);

/** A heading over a group. */
const Heading = (props: {
  /** The group the heading is over. */
  group: CardListGroup;
  /** Alignment classes, matching the cell below. */
  class?: string;
}): JSX.Element => (
  <span class={props.class}>{cardListHeading(props.group).text}</span>
);

/** The headings of a kind's columns, in the order of the facts under them. */
const headings: Record<PublishedCardKind, () => JSX.Element> = {
  command: () => (
    <>
      <span>Name</span>
      <Heading group="initiative" class="text-center" />
      <Heading group="commit" class="text-center" />
      <Heading group="command" />
      <Heading group="round" />
      <Heading group="support" />
      <Heading group="cost" class="text-center" />
    </>
  ),
  unit: () => (
    <>
      {/* The artwork's column has no heading: a picture needs none. */}
      <span />
      <span>Name</span>
      <For each={cardListStats}>
        {(stat) => (
          <span class="text-center hyphens-auto">{cardListStatName(stat)}</span>
        )}
      </For>
      <Heading group="limit" class="text-center" />
      <Heading group="cost" class="text-center" />
    </>
  ),
};

/**
 * The rows of a card list, under their headings where the list is wide: one
 * sheet of pale hide, ruled between entries as the log is, like a register.
 * The headings are written at the sheet's head. They are for the eye: each
 * fact already names itself to assistive technology, so they are hidden
 * from it.
 */
const CardRows = (props: {
  /** Which kind of card, which decides the columns. */
  kind: PublishedCardKind;
  /** Receives the list element, for a caller that must find a row. */
  listRef?: (element: HTMLUListElement) => void;
  /** The rows, as `CardListRow` items. */
  children: JSX.Element;
}): JSX.Element => (
  <div class="@container w-full min-w-0">
    <div
      class={`record grid w-full min-w-0 grid-cols-[minmax(0,1fr)_auto] rounded-sm @wide:gap-x-4 ${wideColumns[props.kind]}`}
    >
      {/* The headings are ruled off from the first entry, as each entry is */}
      {/* from the next. */}
      <div
        aria-hidden="true"
        class="heading groove-bottom hidden items-end px-3 pt-2 pb-1.5 text-xs text-muted-foreground @wide:col-span-full @wide:grid @wide:grid-cols-subgrid"
      >
        <span class="col-[1/-2] grid grid-cols-subgrid items-end">
          {headings[props.kind]()}
        </span>
      </div>
      <ul ref={props.listRef} class="col-span-full grid grid-cols-subgrid">
        {props.children}
      </ul>
    </div>
  </div>
);

/**
 * One card in a list: an entry on the list's sheet, ruled off from the next,
 * and dyed weld while its card is pinned. The row's padding belongs to its pin button, which shows the card
 * at full size in the drawer it controls; the action stays its own control,
 * alone at the right. The facts are in Ysabeau, whose figures line up. The
 * card browser and the army builder both list cards with it, inside
 * `CardRows`.
 */
const CardListRow = (props: {
  /** Which kind of card, which decides the row's layout. */
  kind: PublishedCardKind;
  /** The card's name, lettered in minium. */
  name: string;
  /** The card's id, so holding Alt over the row shows its face. */
  id: string;
  /** The card's published version, for the same face. */
  version: string;
  /** The row's facts, as application built them. */
  marks: readonly CardListMark[];
  /** A unit card's artwork, which leads its row; null for none, or a command card. */
  imageUrl: string | null;
  /** Whether this row's card is the one shown at full size. */
  pinned: boolean;
  /** The id of the drawer the pin button opens. */
  controls: string;
  /** Called when the player presses the card's name to pin or unpin it. */
  onPin: () => void;
  /** Receives the row, for a caller that must scroll to it. */
  rowRef?: (element: HTMLLIElement) => void;
  /** The row's own control, such as Add to army, kept apart from the pin. */
  action?: JSX.Element;
}): JSX.Element => {
  // The name is Cinzel in minium: a card's name on a row is rubricated.
  const name = (): JSX.Element => (
    <span class="min-w-0 font-display text-base tracking-wide text-minium">
      {props.name}
    </span>
  );
  return (
    // An entry on the sheet, ruled off from the next as a log line is. The
    // last has no rule: the sheet's own edge closes it. Its rule is cleared
    // rather than never given, so forced colours, which draw `groove-bottom`
    // as a border, still rule the others. Pinned, its
    // stretch of the hide is dyed weld, so the chosen card is shown by dye
    // and by `aria-expanded`, not by hue alone.
    // Holding Alt over the row, or on its pin, shows the card where the row
    // lies, as it does at the table.
    <li
      ref={props.rowRef}
      {...inspectAttributes(props)}
      class={`col-span-full grid grid-cols-subgrid items-center groove-bottom last:[--edge-bottom:none] ${props.pinned ? 'texture-leather-30 bg-weld' : ''}`}
    >
      {/* The pin is a button, not the whole row, so the row's own action */}
      {/* stays a separate control and focus has one place on the facts. */}
      <button
        type="button"
        class="min-w-0 py-3 pl-3 text-left text-sm @wide:col-[1/-2] @wide:grid @wide:grid-cols-subgrid @wide:items-center"
        aria-expanded={props.pinned}
        aria-controls={props.controls}
        onClick={() => {
          props.onPin();
        }}
      >
        {/* Says what pressing does; the facts after it are the button's */}
        {/* name. */}
        <span class="sr-only">Pin this card at full size. </span>
        {props.kind === 'command' ? (
          <CommandFacts name={name()} marks={props.marks} />
        ) : (
          <UnitFacts
            name={name()}
            imageUrl={props.imageUrl}
            marks={props.marks}
          />
        )}
      </button>
      {/* The action sits in its own cell at the right, with the pin's */}
      {/* padding, so it is a 24px+ target and never inside the pin button. */}
      <div class="flex items-center justify-end px-3 py-3">{props.action}</div>
    </li>
  );
};

export { CardListRow, CardRows };
