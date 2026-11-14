import { Tabs } from '@kobalte/core/tabs';
import { For } from 'solid-js';
import type { JSX } from 'solid-js';
import { cx } from '@interface/lib';
import type { PublishedCardKind } from '@interface/lib';

/** The dyes a folio comes in. Each kind of card keeps its own, wherever it is browsed. */
const FOLIO_DYES = {
  woad: 'bg-woad',
  purple: 'bg-purple',
} as const;

type FolioDye = keyof typeof FOLIO_DYES;

/** Each dye as lettering, for a name on a light ground in its kind's colour. */
const DYE_INKS: Readonly<Record<FolioDye, string>> = {
  woad: 'text-woad',
  purple: 'text-purple',
};

/** Command cards are woad and unit cards purple, in the card browser and the army builder alike. */
const CARD_KIND_DYES: Readonly<Record<PublishedCardKind, FolioDye>> = {
  command: 'woad',
  unit: 'purple',
};

/** The ink a card kind's names are lettered in: its folio's dye. */
const cardKindInk = (kind: PublishedCardKind): string =>
  DYE_INKS[CARD_KIND_DYES[kind]];

interface FolioTab<T extends string> {
  readonly value: T;
  readonly label: string;
  readonly dye: FolioDye;
}

/*
 * A fore-edge tab, in its folio's dye. The chosen tab joins the folio: no
 * lower edge, no shadow, full height. The other sits lower and in shade.
 */
const tabClass =
  'raised ground-dark texture-leather-15 rounded-t-md px-4 pt-2 pb-1.5 font-display text-sm tracking-wide data-selected:pb-2.5 data-selected:shadow-none data-selected:[--edge-bottom:none] not-data-selected:brightness-75 not-data-selected:hover:brightness-90';

/**
 * A folio with fore-edge tabs: for a switch that changes what a whole panel
 * shows. Kobalte tabs, so it is a tablist with a tab panel, not a row of
 * pressed buttons. The folio takes the chosen tab's dye, so the switch
 * visibly recolours what it changes. Anything scoped to the chosen tab
 * belongs inside, in `children`.
 */
const FolioTabs = <T extends string>(props: {
  /** Names the tablist for assistive technology. */
  label: string;
  tabs: readonly FolioTab<T>[];
  value: T;
  onChange: (value: T) => void;
  class?: string;
  children: JSX.Element;
}): JSX.Element => {
  const dye = (): string => {
    const chosen = props.tabs.find((tab) => tab.value === props.value);
    return chosen === undefined ? '' : FOLIO_DYES[chosen.dye];
  };

  return (
    <Tabs
      class={cx('flex min-h-0 flex-col', props.class)}
      value={props.value}
      onChange={(value) => {
        const chosen = props.tabs.find((tab) => tab.value === value);
        if (chosen !== undefined) {
          props.onChange(chosen.value);
        }
      }}
    >
      <Tabs.List aria-label={props.label} class="flex shrink-0 items-end gap-1">
        <For each={props.tabs}>
          {(tab) => (
            <Tabs.Trigger
              value={tab.value}
              class={`${tabClass} ${FOLIO_DYES[tab.dye]}`}
            >
              {tab.label}
            </Tabs.Trigger>
          )}
        </For>
      </Tabs.List>
      <For each={props.tabs}>
        {(tab) => (
          <Tabs.Content
            value={tab.value}
            class={`raised ground-dark texture-leather-15 flex min-h-0 flex-1 flex-col gap-4 overflow-hidden rounded-md rounded-tl-none p-4 ${dye()}`}
          >
            {props.children}
          </Tabs.Content>
        )}
      </For>
    </Tabs>
  );
};

export { CARD_KIND_DYES, cardKindInk, type FolioDye, type FolioTab, FolioTabs };
