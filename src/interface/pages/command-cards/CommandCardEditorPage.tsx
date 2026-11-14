import { useCommandCardEditor, useCurrentUnitCardsQuery } from '@application';
import {
  Card,
  CardContent,
  CardHeader,
  CardPreviewPanel,
  CardTitle,
  CommandCardForm,
  DraftErrorSummary,
  EditorToolbar,
  PublishedCardFace,
  buttonVariants,
  withDraftErrorFocus,
} from '@interface/components';
import { Link, useParams } from '@tanstack/solid-router';
import { For, Show } from 'solid-js';
import type { JSX } from 'solid-js';

/*
 * The form takes the main column and the preview stays beside it, so an edit
 * and its effect on the card are in view together. On a narrow screen the
 * preview follows the form.
 *
 * Enter in a field does not publish: publishing is outward and deliberate, so
 * it is only ever the Publish button.
 */
export function CommandCardEditorPage(): JSX.Element {
  const params = useParams({ from: '/admin/command-cards/$cardId' });
  const editor = useCommandCardEditor(() => params().cardId);
  const unitCatalog = useCurrentUnitCardsQuery();

  return (
    <main class="container mx-auto flex flex-col gap-6 p-4 py-8">
      <div class="flex items-center gap-2 text-sm">
        <Link
          to="/cards"
          class={buttonVariants({ variant: 'bronze', size: 'sm' })}
        >
          <span aria-hidden="true">←</span> Cards
        </Link>
      </div>

      <Show
        when={!editor.isLoading()}
        fallback={<p class="text-muted-foreground">Loading command card…</p>}
      >
        <Show
          when={editor.draft()}
          fallback={
            <Card surface="notice">
              <CardContent class="py-6">
                <p class="text-destructive text-sm">
                  {editor.loadErrorMessage() ?? 'Command card not found.'}
                </p>
              </CardContent>
            </Card>
          }
        >
          {(card) => (
            <>
              <EditorToolbar
                title={() => card().name || 'Untitled command card'}
                subtitle={() =>
                  editor.isNewVersion()
                    ? 'New version (unsaved)'
                    : `Version ${card().version}`
                }
                isSaving={() => editor.publish.isPending}
                isPreviewing={() => editor.previewMutation.isPending}
                onSave={withDraftErrorFocus(
                  editor.save,
                  editor.validationErrors,
                )}
                onPreview={withDraftErrorFocus(
                  editor.preview,
                  editor.validationErrors,
                )}
              />

              <Show when={editor.notices().length > 0}>
                <Card surface="notice">
                  <CardContent class="py-6">
                    <ul class="text-muted-foreground list-disc space-y-1 pl-5 text-sm">
                      <For each={editor.notices()}>
                        {(message) => <li>{message}</li>}
                      </For>
                    </ul>
                  </CardContent>
                </Card>
              </Show>

              {/* TODO(wrong): no field gets aria-invalid or aria-describedby for its own error: the messages reach the interface without the field they belong to. Settle with each message carrying its field from application. */}
              <DraftErrorSummary errors={editor.validationErrors} />

              <Show when={editor.publish.error}>
                {(error) => (
                  <Card surface="notice">
                    <CardContent class="py-6">
                      <p class="text-destructive text-sm">{error().message}</p>
                    </CardContent>
                  </Card>
                )}
              </Show>

              <div class="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
                <CommandCardForm
                  card={card}
                  onChange={(nextCard) => {
                    editor.updateDraft(() => nextCard);
                  }}
                  unitCatalog={() => unitCatalog.data}
                  isUnitCatalogLoading={() => unitCatalog.isLoading}
                />
                <div class="flex flex-col gap-4 lg:sticky lg:top-4">
                  <CardPreviewPanel
                    svg={editor.previewSvg}
                    alt="Command card preview"
                    errorMessage={editor.previewError}
                  />
                  <Show when={editor.publishedFace()}>
                    {(face) => (
                      <Card surface="leather">
                        <CardHeader>
                          <CardTitle>Published card</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <PublishedCardFace
                            kind="command"
                            id={face().id}
                            version={face().version}
                            name={face().name}
                            size="md"
                            class="mx-auto"
                          />
                        </CardContent>
                      </Card>
                    )}
                  </Show>
                </div>
              </div>
            </>
          )}
        </Show>
      </Show>
    </main>
  );
}
