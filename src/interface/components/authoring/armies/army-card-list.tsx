import type { CardListMark } from '@application';
import { commandCardListMarks, unitCardListMarks } from '@application';
import type {
  CommandCard,
  UnitCount,
  UnitType,
} from '@classicalmoser/prevail-rules/domain';
import {
  CardListCost,
  CardListMarks,
} from '@interface/components/card-browser/card-list-marks';
import type { PublishedCardKind } from '@interface/lib';
import { Index } from 'solid-js';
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
 * Name and marks for each card. The action sits on the row.
 * The row padding is part of the pin button. The action stays its own control.
 */
const ArmyCardList = (props: {
  pane: ArmyPinnedCard['pane'];
  cards: Accessor<readonly ArmyListCard[]>;
  pinnedId: Accessor<string | undefined>;
  pinnedKind: Accessor<PublishedCardKind | undefined>;
  onPin: (card: ArmyListCard) => void;
  action: (card: Accessor<ArmyListCard>) => JSX.Element;
}): JSX.Element => (
  <ul class="@container flex w-full min-w-0 flex-col gap-1.5">
    {/* TODO(wrong): Index keys rows by position, so when a middle unit drops to zero the focused − stays put and now belongs to the next unit; a second press decrements the wrong unit. Settle with For keyed by id, and focus placed on removal. */}
    <Index each={props.cards()}>
      {(card) => {
        const pinned = (): boolean =>
          props.pinnedId() === card().id && props.pinnedKind() === card().kind;
        return (
          <li
            class={`raised ground-light texture-leather-30 flex w-full min-w-0 flex-col rounded-sm hover:brightness-105 @md:flex-row @md:items-stretch ${pinned() ? 'bg-weld' : 'bg-leather'}`}
          >
            <button
              type="button"
              id={rowElementId({
                pane: props.pane,
                kind: card().kind,
                id: card().id,
                version: card().version,
                name: card().name,
              })}
              class="grid min-h-full w-full min-w-0 flex-1 grid-cols-[minmax(0,12rem)_minmax(0,1fr)_auto] items-start gap-x-3 gap-y-1 py-3 pr-3 pl-3 text-left"
              aria-expanded={pinned()}
              aria-controls={ARMY_PINNED_CARD_ID}
              onClick={() => {
                props.onPin(card());
              }}
            >
              <span class="sr-only">Pin this card at full size. </span>
              <span class="truncate text-sm font-medium">{card().name}</span>
              <CardListMarks marks={card().marks} />
              <CardListCost marks={card().marks} />
            </button>
            <div class="flex shrink-0 items-center px-3 pb-3 @md:py-3 @md:pl-0">
              {props.action(card)}
            </div>
          </li>
        );
      }}
    </Index>
  </ul>
);

export {
  type ArmyListCard,
  ArmyCardList,
  commandListCard,
  unitListCard,
  unitNamesById,
};
