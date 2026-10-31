import {
  armyLensModes,
  gameModeLabel,
  isArmyLensMode,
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
  NativeSelect,
  NativeSelectOption,
  buttonVariants,
} from '@interface/components';
import type { PublishedCardKind } from '@interface/lib';
import { Link, useParams } from '@tanstack/solid-router';
import { createSignal, For, Show } from 'solid-js';
import type { JSX } from 'solid-js';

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

  return (
    <main class="flex h-full min-h-0 flex-col gap-4 overflow-hidden p-4">
      {/*
        The name stays on the left. Army type, the catalog switch, and save sit on the right.
        The page itself does not scroll. The type only changes which rules the draft is checked against.
      */}
      <div class="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-b py-2">
        <Link
          to="/armies"
          class={buttonVariants({ variant: 'ghost', size: 'sm' })}
        >
          ← Armies
        </Link>
        <Show when={editor.draft()}>
          {(army) => <ArmyNameControl army={army} onSetName={editor.setName} />}
        </Show>
        <div class="ml-auto flex flex-wrap items-center justify-end gap-2">
          <NativeSelect
            size="sm"
            class="w-36"
            aria-label="Army type"
            value={editor.gameMode()}
            onChange={(event) => {
              const next = event.currentTarget.value;
              if (!isArmyLensMode(next) || next === editor.gameMode()) {
                return;
              }
              editor.setGameMode(next);
            }}
          >
            <For each={armyLensModes}>
              {(name) => (
                <NativeSelectOption value={name}>
                  {gameModeLabel(name)}
                </NativeSelectOption>
              )}
            </For>
          </NativeSelect>
          <Show when={editor.draft()}>
            <fieldset class="flex gap-2 border-0 p-0">
              <legend class="sr-only">Card browser</legend>
              <Button
                type="button"
                size="sm"
                variant={browserKind() === 'unit' ? 'bronze' : 'iron'}
                aria-pressed={browserKind() === 'unit'}
                onClick={() => {
                  setBrowserKind('unit');
                }}
              >
                Units
              </Button>
              <Button
                type="button"
                size="sm"
                variant={browserKind() === 'command' ? 'bronze' : 'iron'}
                aria-pressed={browserKind() === 'command'}
                onClick={() => {
                  setBrowserKind('command');
                }}
              >
                Command cards
              </Button>
            </fieldset>
          </Show>
          <Show when={editor.draft() !== undefined}>
            <Button
              type="button"
              variant="bronze"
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
            <Card class="bg-paper">
              <CardContent class="py-6">
                <p class="text-destructive text-sm">
                  {editor.loadErrorMessage() ?? 'Army not found.'}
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
                <Card class="shrink-0 bg-paper">
                  <CardContent class="py-6">
                    <ul class="text-destructive list-disc space-y-1 pl-5 text-sm">
                      <For each={editor.shapeErrors()}>
                        {(message) => <li>{message}</li>}
                      </For>
                    </ul>
                  </CardContent>
                </Card>
              </Show>

              <Show when={editor.update.isError}>
                <Card class="shrink-0 bg-paper">
                  <CardContent class="py-6">
                    <p class="text-destructive text-sm">
                      {editor.update.error instanceof Error
                        ? editor.update.error.message
                        : 'Failed to save army.'}
                    </p>
                  </CardContent>
                </Card>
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
                cardAction={cardAction}
                onSetUnitCount={setUnitCount}
                onAddCommandCard={addCommandCard}
                onRemoveCommandCard={removeCommandCard}
              />
            </>
          )}
        </Show>
      </Show>
    </main>
  );
}
