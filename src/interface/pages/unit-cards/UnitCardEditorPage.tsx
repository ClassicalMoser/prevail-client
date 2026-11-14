import { useUnitCardEditor } from '@application';
import {
  Card,
  CardContent,
  CardHeader,
  CardPreviewPanel,
  CardTitle,
  DraftErrorSummary,
  EditorToolbar,
  PublishedCardFace,
  UnitCardForm,
  buttonVariants,
  withDraftErrorFocus,
} from '@interface/components';
import type { UnitType } from '@classicalmoser/prevail-rules/domain';
import { Link, useParams } from '@tanstack/solid-router';
import { Show } from 'solid-js';
import type { JSX } from 'solid-js';

/*
 * The form takes the main column and the preview stays beside it, so an edit
 * and its effect on the card are in view together. On a narrow screen the
 * preview follows the form.
 *
 * Enter in a field does not publish: publishing is outward and deliberate, so
 * it is only ever the Publish button.
 */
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
          <span aria-hidden="true">←</span> Cards
        </Link>
      </div>

      <Show
        when={!editor.isLoading()}
        fallback={<p class="text-muted-foreground">Loading unit card…</p>}
      >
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
                title={() => unit().name || 'Untitled unit card'}
                subtitle={() =>
                  editor.isNewVersion()
                    ? 'New version (unsaved)'
                    : `Version ${unit().version}`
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

              {/* TODO(wrong): no field gets aria-invalid or aria-describedby for its own error: the messages reach the interface without the field they belong to. Settle with each message carrying its field from application. */}
              <DraftErrorSummary errors={editor.validationErrors} />

              <div class="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
                <UnitCardForm
                  unit={unit}
                  onChange={(nextUnit: UnitType) => {
                    editor.updateDraft(() => nextUnit);
                  }}
                />
                <div class="flex flex-col gap-4 lg:sticky lg:top-4">
                  <CardPreviewPanel
                    svg={editor.previewSvg}
                    alt="Unit card preview"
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
                            kind="unit"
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
