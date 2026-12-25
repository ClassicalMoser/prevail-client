import { Tabs } from '@kobalte/core/tabs';
import { For } from 'solid-js';
import type { JSX } from 'solid-js';
import { cx } from '@interface/lib';
import type { PublishedCardKind } from '@interface/lib';

/** The dyes a folio comes in. Each kind of card keeps its own, wherever it is browsed; the play lobby's tabs take the rest. */
const FOLIO_DYES = {
  woad: 'bg-woad',
  purple: 'bg-purple',
  madder: 'bg-madder',
  sable: 'bg-sable',
} as const;

type FolioDye = keyof typeof FOLIO_DYES;

/** Command cards are woad and unit cards purple, in the card browser and the army builder alike. */
const CARD_KIND_DYES: Readonly<Record<PublishedCardKind, FolioDye>> = {
  command: 'woad',
  unit: 'purple',
};

/** One tab of a folio: what it switches to, what it says, and its dye. */
interface FolioTab<T extends string> {
  /** The value the folio holds while this tab is chosen. */
  readonly value: T;
  /** The tab's words, a few at most (Cinzel). */
  readonly label: string;
  /** The dye the whole folio takes while this tab is chosen. */
  readonly dye: FolioDye;
}

/*
 * A fore-edge tab, in its folio's dye: cloth, as the folio is. The chosen
 * tab joins the folio: no lower edge, no shadow, full height. The other sits
 * lower and in shade.
 */
const tabClass =
  'raised ground-dark texture-fabric-30 rounded-t-md px-4 pt-2 pb-1.5 font-display text-sm tracking-wide data-selected:pb-2.5 data-selected:shadow-none data-selected:[--edge-bottom:none] not-data-selected:brightness-75 not-data-selected:hover:brightness-90';

/**
 * A folio with fore-edge tabs: for a switch that changes what a whole panel
 * shows. A folio is dyed cloth, so the dye names what it holds and the hide
 * is kept for what is read on it. Kobalte tabs, so it is a tablist with a
 * tab panel, not a row of pressed buttons. The folio takes the chosen tab's
 * dye, so the switch visibly recolours what it changes. Anything scoped to
 * the chosen tab belongs inside, in `children`.
 */
const FolioTabs = <T extends string>(props: {
  /** Names the tablist for assistive technology. */
  label: string;
  /** The tabs, left to right. */
  tabs: readonly FolioTab<T>[];
  /** The chosen tab's value; the page owns it. */
  value: T;
  /** Called with the value of the tab the player chose. */
  onChange: (value: T) => void;
  /** Extra classes for the folio, such as its height. */
  class?: string;
  /** What the chosen tab shows, laid on the folio. */
  children: JSX.Element;
}): JSX.Element => {
  // The folio wears the chosen tab's dye, so the switch visibly recolours
  // what it changes; a value no tab holds leaves it undyed.
  const dye = (): string => {
    const chosen = props.tabs.find((tab) => tab.value === props.value);
    return chosen === undefined ? '' : FOLIO_DYES[chosen.dye];
  };

  return (
    <Tabs
      class={cx('flex min-h-0 flex-col', props.class)}
      value={props.value}
      onChange={(value) => {
        // Kobalte hands back a string; the page is given the typed value.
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
      {/* The top-left corner is square so the chosen tab joins the folio. */}
      <For each={props.tabs}>
        {(tab) => (
          <Tabs.Content
            value={tab.value}
            class={`raised ground-dark texture-fabric-30 flex min-h-0 flex-1 flex-col gap-4 overflow-hidden rounded-md rounded-tl-none p-4 ${dye()}`}
          >
            {props.children}
          </Tabs.Content>
        )}
      </For>
    </Tabs>
  );
};

export { CARD_KIND_DYES, type FolioDye, type FolioTab, FolioTabs };
