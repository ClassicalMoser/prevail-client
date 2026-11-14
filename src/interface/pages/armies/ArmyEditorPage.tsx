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
  BackLink,
  Button,
  Notice,
  NoticeList,
  Select,
  TableTop,
} from '@interface/components';
import type { ArmyRowActions } from '@interface/components/authoring/armies/army-card-actions';
import type { PublishedCardKind } from '@interface/lib';
import { useParams } from '@tanstack/solid-router';
import { createSignal, Show } from 'solid-js';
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
        <BackLink to="/armies" label="Armies" />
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
              aria-disabled={editor.update.isPending}
              onClick={() => {
                if (!editor.update.isPending) {
                  editor.save();
                }
              }}
            >
              {editor.update.isPending ? 'Saving…' : 'Save'}
            </Button>
          </Show>
        </div>
      </div>

      <Show
        when={!editor.isLoading()}
        fallback={<Notice>Loading army…</Notice>}
      >
        <Show
          when={editor.draft()}
          fallback={
            <Notice tone="destructive">
              <p>{editor.loadErrorMessage()}</p>
              <Show when={editor.shapeErrors().length > 0}>
                <NoticeList class="mt-2" messages={editor.shapeErrors()} />
              </Show>
            </Notice>
          }
        >
          {(army) => (
            <>
              <Show when={editor.shapeErrors().length > 0}>
                <Notice tone="destructive" class="shrink-0">
                  <NoticeList messages={editor.shapeErrors()} />
                </Notice>
              </Show>

              <Show when={editor.saveErrorMessage()}>
                {(message) => (
                  <Notice tone="destructive" class="shrink-0">
                    {message()}
                  </Notice>
                )}
              </Show>

              <TableTop class="flex min-h-0 flex-1 flex-col">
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
              </TableTop>
            </>
          )}
        </Show>
      </Show>
    </main>
  );
}
