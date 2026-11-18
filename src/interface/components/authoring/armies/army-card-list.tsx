import type { CardListMark } from '@application';
import { commandCardListMarks, unitCardListMarks } from '@application';
import type {
  CommandCard,
  UnitCount,
  UnitType,
} from '@classicalmoser/prevail-rules/domain';
import { CardListRow, CardRows } from '../../card-browser/card-list-row';
import type { PublishedCardKind } from '@interface/lib';
import { createMemo, For, onCleanup } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { ARMY_PINNED_CARD_ID, rowElementId } from './army-card-face';
import type { ArmyPinnedCard } from './army-card-face';

/**
 * One card as a list row shows it: built from a unit or command card by
 * `unitListCard` and `commandListCard`.
 */
interface ArmyListCard {
  /** The card's id. */
  id: string;
  /** The card's name. */
  name: string;
  /** The card's version, for its image path. */
  version: string;
  /** Which kind of card. */
  kind: PublishedCardKind;
  /** The row's marks: the card's text, from application. */
  marks: readonly CardListMark[];
}

/** A unit card as a list row. */
const unitListCard = (unit: UnitType): ArmyListCard => {
  const row: ArmyListCard = {
    id: unit.id,
    name: unit.name,
    version: unit.version,
    kind: 'unit',
    marks: unitCardListMarks(unit),
  };
  return row;
};

/**
 * A command card as a list row; its marks name units, so the unit names are
 * passed in.
 */
const commandListCard = (
  card: CommandCard,
  unitNames: ReadonlyMap<string, string>,
): ArmyListCard => {
  const row: ArmyListCard = {
    id: card.id,
    name: card.name,
    version: card.version,
    kind: 'command',
    marks: commandCardListMarks(card, unitNames),
  };
  return row;
};

/**
 * Catalog names first, then the army, so a roster name wins when both exist.
 */
const unitNamesById = (
  catalog: readonly UnitType[] | undefined,
  units: readonly UnitCount[],
): Map<string, string> => {
  const names = new Map<string, string>();
  for (const unit of catalog ?? []) {
    names.set(unit.id, unit.name);
  }
  for (const unit of units) {
    names.set(unit.unitType.id, unit.unitType.name);
  }
  return names;
};

/**
 * When a row that held focus leaves the list, focus goes to the name of the
 * row now in its place, or the one before it when it was the last, rather
 * than falling to the page. When no row is left, the list itself is gone, so
 * focus goes to the heading of the section that held it (`data-list-heading`).
 */
const focusRowAt = (
  list: HTMLUListElement,
  section: Element | null,
  index: number,
): void => {
  // A list that left the page has no rows to focus.
  const rows = list.isConnected ? list.children : undefined;
  const row = rows?.item(index) ?? rows?.item(rows.length - 1);
  const target =
    row?.querySelector<HTMLElement>('button') ??
    section?.querySelector<HTMLElement>('[data-list-heading]');
  target?.focus();
};

/**
 * Name and marks for each card. The action sits on the row.
 * The row padding is part of the pin button. The action stays its own control.
 * Rows are keyed by card id, so a control keeps its card when a row above it
 * goes. Every card in one list is the same kind, so the id is enough.
 */
const ArmyCardList = (props: {
  /** Which list this is, so a pin remembers where it came from. */
  pane: ArmyPinnedCard['pane'];
  /** The rows, all of one kind. */
  cards: Accessor<readonly ArmyListCard[]>;
  /**
   * The id of the card pinned in this list, if any, so its row shows as open.
   */
  pinnedId: Accessor<string | undefined>;
  /**
   * The kind of that card; an id alone could match a card of the other kind.
   */
  pinnedKind: Accessor<PublishedCardKind | undefined>;
  /** The author asked to open a row's card large. */
  onPin: (card: ArmyListCard) => void;
  /** The row's own buttons, such as count or add/remove. */
  action: (card: Accessor<ArmyListCard>) => JSX.Element;
}): JSX.Element => {
  // The list element and each row are remembered so that, when a row is removed
  // while it holds focus, focus can move to a neighbour.
  let list: HTMLUListElement | undefined;

  const ids = createMemo(() => props.cards().map((card) => card.id));
  // Every card in one list is the same kind, so the first says the list's layout.
  const kind = (): PublishedCardKind => props.cards()[0]?.kind ?? 'unit';
  const byId = createMemo(
    () => new Map(props.cards().map((card) => [card.id, card])),
  );

  const rememberList = (element: HTMLUListElement): void => {
    list = element;
  };

  return (
    <CardRows kind={kind()} listRef={rememberList}>
      <For each={ids()}>
        {(id, index) => {
          const first = byId().get(id);

          // An id with no card is a row that has already gone.
          if (first === undefined) {
            return;
          }
          // The row's card. A row being removed keeps its last card until it goes.
          const card = createMemo<ArmyListCard>(
            (last) => byId().get(id) ?? last,
            first,
          );
          // The row is open only if both the id and the kind match.
          const pinned = (): boolean =>
            props.pinnedId() === card().id &&
            props.pinnedKind() === card().kind;
          let row: HTMLLIElement | undefined;
          const rememberRow = (element: HTMLLIElement): void => {
            row = element;
          };
          // The row is disposed while still in the document, so it can tell
          // whether it held focus.
          onCleanup(() => {
            const held = row?.contains(document.activeElement) === true;
            const at = index();
            const host = list;
            if (!held || host === undefined) {
              return;
            }
            const section = host.closest('section');
            queueMicrotask(() => {
              focusRowAt(host, section, at);
            });
          });
          return (
            <CardListRow
              name={card().name}
              id={card().id}
              version={card().version}
              marks={card().marks}
              kind={card().kind}
              pinned={pinned()}
              controls={ARMY_PINNED_CARD_ID}
              onPin={() => {
                props.onPin(card());
              }}
              buttonId={rowElementId({
                pane: props.pane,
                kind: card().kind,
                id: card().id,
              })}
              rowRef={rememberRow}
              action={props.action(card)}
            />
          );
        }}
      </For>
    </CardRows>
  );
};

export {
  type ArmyListCard,
  ArmyCardList,
  commandListCard,
  unitListCard,
  unitNamesById,
};
