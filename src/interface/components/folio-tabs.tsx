import { Tabs } from '@kobalte/core/tabs';
import { For, Show } from 'solid-js';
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
 * A fore-edge tab, in its folio's dye. The chosen tab joins the folio: no
 * lower edge, no shadow, full height. The other sits lower and in shade.
 */
// TODO(wrong): the chosen tab is shown by dye and brightness alone (`not-data-selected:brightness-75`, no lower edge), which vanishes in forced colours. What would settle it: a system-colour outline or a mark on the selected tab, and `aria-selected` is Kobalte's.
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
  /** The tabs, left to right. */
  tabs: readonly FolioTab<T>[];
  /** The chosen tab's value; the page owns it. */
  value: T;
  /** Called with the value of the tab the player chose. */
  onChange: (value: T) => void;
  /** Extra classes for the folio, such as its height. */
  class?: string;
  /**
   * Actions on the board beside the tabs, at the right end of their row: for
   * the whole collection (a new army), not one tab's contents. Outside the
   * tablist, which holds only tabs.
   */
  actions?: JSX.Element;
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
      {/* The row wraps upward, so the tabs stay on the folio's edge and the */}
      {/* actions drop above them when narrow. */}
      <div class="flex shrink-0 flex-wrap-reverse items-end justify-between gap-x-4 gap-y-2">
        <Tabs.List aria-label={props.label} class="flex items-end gap-1">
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
        {/* The actions sit outside the tablist, which holds only tabs. The */}
        {/* padding lifts them level with the tab labels. */}
        <Show when={props.actions !== undefined}>
          <div class="ml-auto flex flex-wrap-reverse justify-end gap-2 pb-2">
            {props.actions}
          </div>
        </Show>
      </div>
      {/* The top-left corner is square so the chosen tab joins the folio. */}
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

export { CARD_KIND_DYES, type FolioDye, type FolioTab, FolioTabs };
