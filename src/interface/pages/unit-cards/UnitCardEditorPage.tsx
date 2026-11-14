import { useUnitCardEditor } from '@application';
import {
  Card,
  CardContent,
  CardPreviewPanel,
  EditorToolbar,
  PublishedCardFace,
  UnitCardForm,
  buttonVariants,
} from '@interface/components';
import type { UnitType } from '@classicalmoser/prevail-rules/domain';
import { Link, useParams } from '@tanstack/solid-router';
import { For, Show } from 'solid-js';
import type { JSX } from 'solid-js';

export function UnitCardEditorPage(): JSX.Element {
  const params = useParams({ from: '/admin/unit-cards/$cardId' });
  const editor = useUnitCardEditor(() => params().cardId);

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
        fallback={<p class="text-muted-foreground">Loading unit card…</p>}
      >
        <Show when={editor.publishedFace()}>
          {(face) => (
            <div class="flex flex-col gap-2">
              <p class="text-sm font-medium">Published card</p>
              <PublishedCardFace
                kind="unit"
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
                  {editor.loadErrorMessage() ?? 'Unit card not found.'}
                </p>
              </CardContent>
            </Card>
          }
        >
          {(unit) => (
            <>
              <EditorToolbar
                title={() => unit().name || 'Untitled Unit Card'}
                subtitle={() =>
                  editor.isNewVersion()
                    ? 'New version (unsaved)'
                    : `Version ${unit().version}`
                }
                isSaving={() => editor.publish.isPending}
                isPreviewing={() => editor.previewMutation.isPending}
                onSave={editor.save}
                onPreview={editor.preview}
              />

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

              <CardPreviewPanel
                svg={editor.previewSvg}
                alt="Unit card preview"
                errorMessage={editor.previewError}
              />

              <UnitCardForm
                unit={unit}
                onChange={(nextUnit: UnitType) => {
                  editor.updateDraft(() => nextUnit as UnitType);
                }}
              />
            </>
          )}
        </Show>
      </Show>
    </main>
  );
}
