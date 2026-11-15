import {
  armiesForMode,
  armiesInNoMode,
  armyDisplayName,
  armyLensModes,
  gameModeLabel,
  armyRowActionNames,
  useArchiveOwnedArmyMutation,
  useOwnedArmiesQuery,
} from '@application';
import type { ArmyLensMode } from '@application';
import type { Army } from '@classicalmoser/prevail-rules/domain';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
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

export function ArmiesPage(): JSX.Element {
  const armies = useOwnedArmiesQuery();
  const archive = useArchiveOwnedArmyMutation();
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

  const emptyText = (): string => {
    const chosen = tab();
    if ((armies.data?.length ?? 0) === 0) {
      return 'No armies yet.';
    }
    return chosen === 'none'
      ? 'Every army meets at least one mode.'
      : `No army meets ${gameModeLabel(chosen)}.`;
  };

  const armyRow = (army: Army): JSX.Element => (
    <li class="raised ground-light texture-leather-30 @container rounded-md bg-leather p-3">
      <div class="flex flex-col gap-2 @split:flex-row @split:items-start @split:justify-between">
        <div>
          <p class="font-display tracking-wide">{armyDisplayName(army)}</p>
          <p class="text-muted-foreground text-xs">
            {army.units.length} unit type(s) · {army.commandCards.length}{' '}
            command card(s)
          </p>
        </div>
        <div class="flex flex-wrap gap-2">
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
      <PageHeader
        title="Armies"
        lede="Owned armies for the authenticated player. The editor can check a draft against any mode. That check is not stored on the army."
      />

      <Card surface="folio">
        <CardHeader>
          <CardTitle>Create</CardTitle>
          <CardDescription>
            Creates an empty army, then opens the editor.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link to="/armies/new" class={buttonVariants({ variant: 'silver' })}>
            New army
          </Link>
        </CardContent>
      </Card>

      {/* Your armies on the table, a tab per mode an army is played in, and None for those that meet no mode, as a rules update can leave them. */}
      <TableTop>
        <FolioTabs
          label="Armies by mode"
          tabs={armyTabs}
          value={tab()}
          onChange={setTab}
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
