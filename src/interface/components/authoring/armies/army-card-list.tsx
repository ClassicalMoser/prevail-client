import type { CardListMark } from '@application';
import { commandCardListMarks, unitCardListMarks } from '@application';
import type {
  CommandCard,
  UnitCount,
  UnitType,
} from '@classicalmoser/prevail-rules/domain';
import {
  CardListRow,
  CardRows,
} from '@interface/components/card-browser/card-list-row';
import type { PublishedCardKind } from '@interface/lib';
import { createMemo, For, onCleanup } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { ARMY_PINNED_CARD_ID, rowElementId } from './army-card-face';
import type { ArmyPinnedCard } from './army-card-face';

interface ArmyListCard {
  id: string;
  name: string;
  version: string;
  kind: PublishedCardKind;
  marks: readonly CardListMark[];
}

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
  pane: ArmyPinnedCard['pane'];
  cards: Accessor<readonly ArmyListCard[]>;
  pinnedId: Accessor<string | undefined>;
  pinnedKind: Accessor<PublishedCardKind | undefined>;
  onPin: (card: ArmyListCard) => void;
  action: (card: Accessor<ArmyListCard>) => JSX.Element;
}): JSX.Element => {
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
          if (first === undefined) {
            return;
          }
          // The row's card. A row being removed keeps its last card until it goes.
          const card = createMemo<ArmyListCard>(
            (last) => byId().get(id) ?? last,
            first,
          );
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
