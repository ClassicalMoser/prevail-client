import { useCommandCardEditor, useCurrentUnitCardsQuery } from '@application';
import {
  Card,
  CardContent,
  CardPreviewPanel,
  CommandCardForm,
  EditorToolbar,
  PublishedCardFace,
  buttonVariants,
} from '@interface/components';
import { Link, useParams } from '@tanstack/solid-router';
import { For, Show } from 'solid-js';
import type { JSX } from 'solid-js';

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
          ← Cards
        </Link>
      </div>

      <Show
        when={!editor.isLoading()}
        fallback={<p class="text-muted-foreground">Loading command card…</p>}
      >
        <Show when={editor.publishedFace()}>
          {(face) => (
            <div class="flex flex-col gap-2">
              <p class="text-sm font-medium">Published card</p>
              <PublishedCardFace
                kind="command"
                id={face().id}
                version={face().version}
                name={face().name}
                size="md"
              />
            </div>
          )}
        </Show>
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
                onSave={editor.save}
                onPreview={editor.preview}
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

              {/* TODO(wrong): validation errors are a page-level list: no field gets aria-invalid or aria-describedby, nothing is announced, and focus stays put after a failed Publish. There is no <form>, so Enter does nothing. Settle with field-level errors from application, the page's live region, and whether Enter publishes. */}
              <Show when={editor.validationErrors().length > 0}>
                <Card surface="notice">
                  <CardContent class="py-6">
                    <p class="text-destructive text-sm font-medium">
                      Fix these issues before publishing or previewing:
                    </p>
                    <ul class="text-destructive mt-2 list-disc space-y-1 pl-5 text-sm">
                      <For each={editor.validationErrors()}>
                        {(message) => <li>{message}</li>}
                      </For>
                    </ul>
                  </CardContent>
                </Card>
              </Show>

              <Show when={editor.publish.error}>
                {(error) => (
                  <Card surface="notice">
                    <CardContent class="py-6">
                      <p class="text-destructive text-sm">{error().message}</p>
                    </CardContent>
                  </Card>
                )}
              </Show>

              <CardPreviewPanel
                svg={editor.previewSvg}
                alt="Command card preview"
                errorMessage={editor.previewError}
              />

              <CommandCardForm
                card={card}
                onChange={(nextCard) => {
                  editor.updateDraft(() => nextCard);
                }}
                unitCatalog={() => unitCatalog.data}
                isUnitCatalogLoading={() => unitCatalog.isLoading}
              />
            </>
          )}
        </Show>
      </Show>
    </main>
  );
}
