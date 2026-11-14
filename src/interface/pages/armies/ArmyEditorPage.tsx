import {
  armyLensModes,
  gameModeLabel,
  useArmyEditor,
  useCurrentCommandCardsQuery,
  useCurrentUnitCardsQuery,
} from '@application';
import type { ArmyCardAction, ArmyCardCatalogs } from '@application';
import {
  ArmyEditorForm,
  ArmyNameControl,
  Button,
  Card,
  CardContent,
  Select,
  buttonVariants,
} from '@interface/components';
import type { ArmyRowActions } from '@interface/components/authoring/armies/army-card-actions';
import type { PublishedCardKind } from '@interface/lib';
import { Link, useParams } from '@tanstack/solid-router';
import { createSignal, For, Show } from 'solid-js';
import type { JSX } from 'solid-js';

const armyTypeChoices = armyLensModes.map((mode) => ({
  value: mode,
  label: gameModeLabel(mode),
}));

export function ArmyEditorPage(): JSX.Element {
  const params = useParams({ from: '/admin/armies/$armyId' });
  const unitCatalog = useCurrentUnitCardsQuery();
  const commandCatalog = useCurrentCommandCardsQuery();

  const editor = useArmyEditor(() => params().armyId);

  const [browserKind, setBrowserKind] = createSignal<PublishedCardKind>('unit');

  const cardAction = (
    kind: 'unit' | 'command',
    id: string,
  ): ArmyCardAction | undefined => {
    const catalogs: ArmyCardCatalogs = {
      units: unitCatalog.data,
      commands: commandCatalog.data,
    };
    const action = editor.cardAction(kind, id, catalogs);
    return action;
  };

  const setUnitCount = (id: string, count: number): void => {
    editor.setUnitCountById(id, count, unitCatalog.data);
  };

  const addCommandCard = (id: string): void => {
    editor.addCommandCardById(id, commandCatalog.data);
  };

  const removeCommandCard = (id: string): void => {
    editor.removeCommandCardById(id);
  };

  const rowActions: ArmyRowActions = {
    view: cardAction,
    setUnitCount,
    addCommandCard,
    removeCommandCard,
  };

  // What the page's live region says: a load or save failure. The notices
  // below show the same words; only this region announces them.
  const announcement = (): string =>
    editor.loadErrorMessage() ?? editor.saveErrorMessage() ?? '';

  return (
    <main class="flex h-full min-h-0 flex-col gap-4 overflow-hidden p-4">
      <output class="sr-only">{announcement()}</output>
      {/*
        The name stays on the left. Army type and save sit on the right. The
        card kind is a tab on the browser's folio, since it changes only that panel.
        The page itself does not scroll. The type only changes which rules the draft is checked against.
      */}
      <div class="groove-bottom flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 py-2">
        <Link
          to="/armies"
          class={buttonVariants({ variant: 'bronze', size: 'sm' })}
        >
          <span aria-hidden="true">←</span> Armies
        </Link>
        <Show when={editor.draft()}>
          {(army) => <ArmyNameControl army={army} onSetName={editor.setName} />}
        </Show>
        <div class="ml-auto flex flex-wrap items-center justify-end gap-2">
          <Select
            size="sm"
            class="w-36"
            aria-label="Army type"
            choices={armyTypeChoices}
            value={editor.gameMode()}
            onChange={(next) => {
              if (next !== editor.gameMode()) {
                editor.setGameMode(next);
              }
            }}
          />
          <Show when={editor.draft() !== undefined}>
            <Button
              type="button"
              variant="silver"
              disabled={editor.update.isPending}
              onClick={editor.save}
            >
              {editor.update.isPending ? 'Saving…' : 'Save'}
            </Button>
          </Show>
        </div>
      </div>

      <Show
        when={!editor.isLoading()}
        fallback={<p class="text-muted-foreground">Loading army…</p>}
      >
        <Show
          when={editor.draft()}
          fallback={
            <Card surface="notice">
              <CardContent class="py-6">
                <p class="text-destructive text-sm">
                  {editor.loadErrorMessage()}
                </p>
                <Show when={editor.shapeErrors().length > 0}>
                  <ul class="text-destructive mt-2 list-disc space-y-1 pl-5 text-sm">
                    <For each={editor.shapeErrors()}>
                      {(message) => <li>{message}</li>}
                    </For>
                  </ul>
                </Show>
              </CardContent>
            </Card>
          }
        >
          {(army) => (
            <>
              <Show when={editor.shapeErrors().length > 0}>
                <Card surface="notice" class="shrink-0">
                  <CardContent class="py-6">
                    <ul class="text-destructive list-disc space-y-1 pl-5 text-sm">
                      <For each={editor.shapeErrors()}>
                        {(message) => <li>{message}</li>}
                      </For>
                    </ul>
                  </CardContent>
                </Card>
              </Show>

              <Show when={editor.saveErrorMessage()}>
                {(message) => (
                  <Card surface="notice" class="shrink-0">
                    <CardContent class="py-6">
                      <p class="text-destructive text-sm">{message()}</p>
                    </CardContent>
                  </Card>
                )}
              </Show>

              <ArmyEditorForm
                army={army}
                budget={editor.budget}
                isModeValid={editor.isModeValid}
                unitCatalog={() => unitCatalog.data}
                isUnitCatalogLoading={() => unitCatalog.isLoading}
                commandCatalog={() => commandCatalog.data}
                isCommandCatalogLoading={() => commandCatalog.isLoading}
                browserKind={browserKind}
                onBrowserKind={setBrowserKind}
                actions={rowActions}
              />
            </>
          )}
        </Show>
      </Show>
    </main>
  );
}
