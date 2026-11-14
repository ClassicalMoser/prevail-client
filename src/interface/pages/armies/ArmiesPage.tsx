import {
  armyDisplayName,
  armyRowActionNames,
  useArchiveOwnedArmyMutation,
  useOwnedArmiesQuery,
} from '@application';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  buttonVariants,
  Page,
  PageHeader,
} from '@interface/components';
import { Link } from '@tanstack/solid-router';
import { For, Show } from 'solid-js';
import type { JSX } from 'solid-js';

export function ArmiesPage(): JSX.Element {
  const armies = useOwnedArmiesQuery();
  const archive = useArchiveOwnedArmyMutation();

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

      <Card surface="folio">
        <CardHeader>
          <CardTitle>Your armies</CardTitle>
          <CardDescription>
            Each army keeps its name, units, and command cards.
          </CardDescription>
        </CardHeader>
        <CardContent>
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
                when={(armies.data?.length ?? 0) > 0}
                fallback={
                  <p class="text-muted-foreground text-sm">No armies yet.</p>
                }
              >
                <ul class="flex flex-col gap-3">
                  <For each={armies.data ?? []}>
                    {(army) => (
                      <li class="raised ground-light texture-leather-30 @container rounded-md bg-leather p-3">
                        <div class="flex flex-col gap-2 @split:flex-row @split:items-start @split:justify-between">
                          <div>
                            <p class="font-display tracking-wide">
                              {armyDisplayName(army)}
                            </p>
                            <p class="text-muted-foreground text-xs">
                              {army.units.length} unit type(s) ·{' '}
                              {army.commandCards.length} command card(s)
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
                    )}
                  </For>
                </ul>
              </Show>
            </Show>
          </Show>
        </CardContent>
      </Card>
    </Page>
  );
}
