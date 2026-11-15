import {
  armiesForMode,
  armiesInNoMode,
  armyDisplayName,
  armyLensModes,
  gameModeLabel,
  armyRowActionNames,
  armyUnitCounts,
  useArchiveOwnedArmyMutation,
  useOwnedArmiesQuery,
} from '@application';
import type { ArmyLensMode } from '@application';
import type { Army } from '@classicalmoser/prevail-rules/domain';
import {
  Button,
  buttonVariants,
  FolioTabs,
  Page,
  PageHeader,
  TableTop,
} from '@interface/components';
import type { FolioTab } from '@interface/components';
import { Link } from '@tanstack/solid-router';
import { createSignal, For, Show } from 'solid-js';
import type { JSX } from 'solid-js';

type ArmyTab = ArmyLensMode | 'none';

/** A tab per mode an army is played in, then None. Every tab is the armies' madder. */
const armyTabs: readonly FolioTab<ArmyTab>[] = [
  ...armyLensModes.map(
    (mode): FolioTab<ArmyTab> => ({
      value: mode,
      label: gameModeLabel(mode),
      dye: 'madder',
    }),
  ),
  { value: 'none', label: 'None', dye: 'madder' },
];

/**
 * The author's armies, a tab to each mode an army is played in. They can open
 * an army to edit it, archive it, or start a new one. Mounted by `routeTree`
 * at `/armies`. It calls `useOwnedArmiesQuery` and
 * `useArchiveOwnedArmyMutation`, and keeps only the chosen tab.
 */
export function ArmiesPage(): JSX.Element {
  const armies = useOwnedArmiesQuery();
  const archive = useArchiveOwnedArmyMutation();

  // Standard first: it is the mode most armies are built for.
  const [tab, setTab] = createSignal<ArmyTab>('standard');

  // The chosen tab's armies: those that meet its mode, or for None those
  // that meet no mode. An army that meets several modes is under each.
  const shown = (): Army[] => {
    const all = armies.data ?? [];
    const chosen = tab();
    return chosen === 'none'
      ? armiesInNoMode(all, armyLensModes)
      : armiesForMode(all, chosen);
  };

  // The empty state says why the list is empty, so the author knows whether to
  // make an army or change the tab.
  const emptyText = (): string => {
    const chosen = tab();
    if ((armies.data?.length ?? 0) === 0) {
      return 'No armies yet.';
    }
    return chosen === 'none'
      ? 'Every army meets at least one mode.'
      : `No army meets ${gameModeLabel(chosen)}.`;
  };

  // One army: its name and unit counts to be read, and what the author may do
  // with it.
  const armyRow = (army: Army): JSX.Element => (
    // TODO(composition): the `record` surface written out by hand (`raised ground-light texture-leather-30 bg-leather`), repeated in other files. Settle by using the `record` utility or a `Card` surface.
    <li class="raised ground-light texture-leather-30 @container rounded-md bg-leather p-3">
      <div class="flex flex-col gap-2 @split:flex-row @split:items-start @split:justify-between">
        <div>
          <p class="font-display tracking-wide">{armyDisplayName(army)}</p>
          <Show when={armyUnitCounts(army)}>
            {(counts) => (
              <p class="text-muted-foreground text-sm">{counts()}</p>
            )}
          </Show>
        </div>
        <div class="flex flex-wrap gap-2">
          {/* The visible word is short; the name says which army, since */}
          {/* every row has the same button. It comes from application. */}
          <Link
            to="/armies/$armyId"
            params={{ armyId: army.id }}
            aria-label={armyRowActionNames(army).edit}
            class={buttonVariants({
              variant: 'bronze',
              size: 'sm',
            })}
          >
            Edit
          </Link>
          {/* Iron: archiving takes the army out of the list. Disabled while */}
          {/* one is in flight so a double press does not archive twice. */}
          {/* TODO(wrong): the archive mutation's error is never rendered, so a failed archive leaves the army in the list with no word. Settle by showing `archive.error` in a notice with `role="alert"`. */}
          <Button
            type="button"
            variant="iron"
            size="sm"
            aria-label={armyRowActionNames(army).archive}
            disabled={archive.isPending}
            onClick={() => {
              archive.mutate(army.id);
            }}
          >
            Archive
          </Button>
        </div>
      </div>
    </li>
  );

  return (
    <Page>
      <PageHeader title="Armies" />

      {/* TODO(wrong): the load and archive errors in this page are plain text with no `role="alert"`, so they are not announced. Settle with the live region decision in `RootLayout`. */}
      {/* Your armies on the table, a tab per mode an army is played in, and None for those that meet no mode, as a rules update can leave them. */}
      <TableTop>
        <FolioTabs
          label="Armies by mode"
          tabs={armyTabs}
          value={tab()}
          onChange={setTab}
          // The one thing to do from a list of armies is to make another, so it
          // is silver and sits in the folio's own action slot.
          actions={
            <Link
              to="/armies/new"
              class={buttonVariants({ variant: 'silver' })}
            >
              New army
            </Link>
          }
        >
          <Show
            when={!armies.isLoading}
            fallback={
              <p class="text-muted-foreground text-sm">Loading armies…</p>
            }
          >
            <Show
              when={!armies.isError}
              fallback={
                <p class="text-destructive text-sm">
                  {armies.error instanceof Error
                    ? armies.error.message
                    : 'Failed to load armies.'}
                </p>
              }
            >
              <Show
                when={shown().length > 0}
                fallback={
                  <p class="text-muted-foreground text-sm">{emptyText()}</p>
                }
              >
                <ul class="flex flex-col gap-3">
                  <For each={shown()}>{(army) => armyRow(army)}</For>
                </ul>
              </Show>
            </Show>
          </Show>
        </FolioTabs>
      </TableTop>
    </Page>
  );
}
