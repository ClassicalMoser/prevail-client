import {
  armyLensModes,
  commandCardQueries,
  gameModeLabel,
  unitCardQueries,
  useArmyEditor,
  useCurrentCardsQuery,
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
// TODO(composition): a type imported by a deep path into `components/authoring/armies`, past the component barrel. Settle by exporting `ArmyRowActions` from `@interface/components`.
import type { ArmyRowActions } from '../../components/authoring/armies/ArmyCardActions';
import type { PublishedCardKind } from '@interface/lib';
import { useParams } from '@tanstack/solid-router';
import { createSignal, Show } from 'solid-js';
import type { JSX } from 'solid-js';

// The army type choices are the modes an army is played in, worded by
// application.
const armyTypeChoices = armyLensModes.map((mode) => ({
  value: mode,
  label: gameModeLabel(mode),
}));

/**
 * The army builder: the author names an army, chooses its type, picks unit and
 * command cards from the catalog, watches the budget, and saves. Mounted by
 * `routeTree` at `/armies/$armyId`. It calls `useArmyEditor` for the draft and
 * both catalog queries, and hands the form accessors and the row actions.
 */
export function ArmyEditorPage(): JSX.Element {
  const params = useParams({ from: '/admin/armies/$armyId' });
  const unitCatalog = useCurrentCardsQuery(unitCardQueries);
  const commandCatalog = useCurrentCardsQuery(commandCardQueries);

  const editor = useArmyEditor(() => params().armyId);

  // Which kind of card the catalog shows; local, since it only changes that
  // panel.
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

  // The catalog's row buttons call these; the page binds them to the draft and
  // the catalogs it holds.
  const rowActions: ArmyRowActions = {
    view: cardAction,
    setUnitCount,
    addCommandCard,
    removeCommandCard,
  };

  // Generate builds from the same catalogs the browser shows.
  const generate = (): void => {
    editor.generate({
      units: unitCatalog.data,
      commands: commandCatalog.data,
    });
  };

  // What the page's live region says: a load, save or generate failure. The notices
  // below show the same words; only this region announces them.
  const announcement = (): string =>
    editor.loadErrorMessage() ??
    editor.saveErrorMessage() ??
    editor.generateErrorMessage() ??
    '';

  return (
    // TODO(wrong): the page has no `h1` until the draft loads, and then only the name field stands for it, so a loading or failed page has no heading. Settle by an `h1` for the page that does not wait on the draft.
    <main class="flex h-full min-h-0 flex-col gap-4 overflow-hidden p-4">
      {/* A polite live region that is always mounted, so a message that */}
      {/* arrives later is announced; it is hidden from sight because the */}
      {/* notices below show the same words. */}
      {/* TODO(wrong): only failures are announced; a successful save is silent. Settle by announcing "Saved" here. */}
      <output class="sr-only">{announcement()}</output>
      {/*
        The whole builder lies on one table that takes the page's height; the
        page itself does not scroll. At its head the name stays on the left,
        and the army type and Save sit on the right. The card kind is a tab on
        the browser's folio, since it changes only that panel. The type only
        changes which rules the draft is checked against.
      */}
      <TableTop
        class="min-h-0 flex-1"
        head={
          <>
            <BackLink to="/armies" label="Armies" />
            <Show when={editor.draft()}>
              {(army) => (
                <ArmyNameControl army={army} onSetName={editor.setName} />
              )}
            </Show>
          </>
        }
        actions={
          <>
            {/* The type changes which rules the draft is checked against, so */}
            {/* a choice equal to the current one is not written. */}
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
            {/* Generate replaces the draft's units and cards with a new */}
            {/* legal army of the chosen type. Bronze: it changes only the */}
            {/* draft, and Save is still what keeps it. */}
            <Show when={editor.draft() !== undefined}>
              <Button
                type="button"
                variant="bronze"
                size="sm"
                onClick={generate}
              >
                Generate
              </Button>
            </Show>
            {/* Save appears with the draft. `aria-disabled` rather than */}
            {/* `disabled` while saving: the button keeps focus, so pressing */}
            {/* it does not drop the author to the page body, and the guard */}
            {/* below refuses a second save. */}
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
          </>
        }
      >
        <Show
          when={!editor.isLoading()}
          // TODO(wrong): plain text with no live region (the `<output>` above is the only announcement). Settle with the live region decision in `RootLayout`.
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

                {/* TODO(wrong): the save error is plain text with no `role="alert"`; the `<output>` region announces it, but a sighted author who has scrolled sees no change in focus. Settle with the live region decision. */}
                <Show when={editor.saveErrorMessage()}>
                  {(message) => (
                    <Notice tone="destructive" class="shrink-0">
                      {message()}
                    </Notice>
                  )}
                </Show>

                <Show when={editor.generateErrorMessage()}>
                  {(message) => (
                    <Notice tone="destructive" class="shrink-0">
                      {message()}
                    </Notice>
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
      </TableTop>
    </main>
  );
}
