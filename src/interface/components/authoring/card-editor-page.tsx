import type { CardEditor } from '@application';
import type { PublishedCardKind } from '@interface/lib';
import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { Card, CardContent, CardHeader, CardTitle } from '../card';
import { Notice, NoticeList } from '../notice';
import { BackLink, Page, TableTop, TitlePlate } from '../page';
import { CardPreviewPanel } from './card-preview-panel';
import { DraftErrorSummary, withDraftErrorFocus } from './draft-error-summary';
import { EditorActions } from './editor-toolbar';
import { PublishedCardFace } from './published-card-face';

/** The words a card editor page uses, by kind. */
const EDITOR_WORDS = {
  unit: {
    loading: 'Loading unit card…',
    notFound: 'Unit card not found.',
    untitled: 'Untitled unit card',
    preview: 'Unit card preview',
  },
  command: {
    loading: 'Loading command card…',
    notFound: 'Command card not found.',
    untitled: 'Untitled command card',
    preview: 'Command card preview',
  },
} as const satisfies Record<PublishedCardKind, Record<string, string>>;

/*
 * A card editor, all on one table top: the title with Preview and Publish at
 * its head, what stops a publish, then the form in the main column and the
 * preview beside it, so an edit and
 * its effect on the card are in view together. On a narrow screen the
 * preview follows the form.
 *
 * Enter in a field does not publish: publishing is outward and deliberate, so
 * it is only ever the Publish button. Both kinds of card share this page; the
 * form is the only part that differs.
 */
const CardEditorPage = <
  TDraft extends { name: string; version: string },
>(props: {
  /** Which kind of card is edited; picks the words the page uses. */
  kind: PublishedCardKind;
  /**
   * The editor hook's result: the draft, its errors, and `save` and `preview`.
   * Mounted by `CommandCardEditorPage` and `UnitCardEditorPage`.
   */
  editor: CardEditor<TDraft>;
  /** The form for the draft. */
  children: (draft: Accessor<TDraft>) => JSX.Element;
}): JSX.Element => {
  const words = (): (typeof EDITOR_WORDS)[PublishedCardKind] =>
    EDITOR_WORDS[props.kind];
  // Gentle notes about the draft (not errors); they do not stop a publish.
  const notices = (): readonly string[] => props.editor.notices();

  return (
    <Page>
      {/* The whole editor lies on one table: the title and actions at its */}
      {/* head, then what stops a publish, then the form's sheets and the */}
      {/* preview side by side (MATERIALS, Wood). */}
      <TableTop
        head={
          <>
            <BackLink to="/cards" label="Cards" />
            <Show when={props.editor.draft()}>
              {(draft) => (
                <>
                  <TitlePlate>{draft().name || words().untitled}</TitlePlate>
                  {/* The version is read, so it is on a tag on the table. */}
                  <span class="record rounded-sm px-2 py-1 text-sm text-muted-foreground">
                    {props.editor.isNewVersion()
                      ? 'New version (unsaved)'
                      : `Version ${draft().version}`}
                  </span>
                </>
              )}
            </Show>
          </>
        }
        actions={
          <Show when={props.editor.draft() !== undefined}>
            <EditorActions
              isSaving={() => props.editor.publish.isPending}
              isPreviewing={() => props.editor.previewMutation.isPending}
              onSave={withDraftErrorFocus(
                props.editor.save,
                props.editor.validationErrors,
              )}
              onPreview={withDraftErrorFocus(
                props.editor.preview,
                props.editor.validationErrors,
              )}
            />
          </Show>
        }
      >
        <Show
          when={!props.editor.isLoading()}
          // TODO(wrong): the wait is plain text with no live region. Settle with the live region decision in `RootLayout`.
          fallback={<Notice>{words().loading}</Notice>}
        >
          <Show
            when={props.editor.draft()}
            fallback={
              <Notice tone="destructive">
                {props.editor.loadErrorMessage() ?? words().notFound}
              </Notice>
            }
          >
            {(draft) => (
              <>
                <Show when={notices().length > 0}>
                  <Notice>
                    <NoticeList
                      class="text-muted-foreground"
                      messages={notices()}
                    />
                  </Notice>
                </Show>

                {/* TODO(wrong): no field gets aria-invalid or aria-describedby for its own error: the messages reach the interface without the field they belong to. Settle with each message carrying its field from application. */}
                <DraftErrorSummary errors={props.editor.validationErrors} />

                {/* TODO(wrong): a failed publish is plain text with no `role="alert"`, and a successful one is silent: the author is not told either happened. Settle by announcing both through the page's live region. */}
                <Show when={props.editor.publish.error}>
                  {(error) => (
                    <Notice tone="destructive">{error().message}</Notice>
                  )}
                </Show>

                {/* The form and its preview sit side by side from the page's */}
                {/* `lg` width, and the preview stays in view while the form */}
                {/* scrolls. */}
                <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
                  {props.children(draft)}
                  <div class="flex flex-col gap-4 lg:sticky lg:top-4">
                    <CardPreviewPanel
                      svg={props.editor.previewSvg}
                      alt={words().preview}
                      errorMessage={props.editor.previewError}
                    />
                    {/* The version already published is shown beside the */}
                    {/* draft's preview so the author can compare them. */}
                    <Show when={props.editor.publishedFace()}>
                      {(face) => (
                        <Card surface="leather">
                          <CardHeader>
                            <CardTitle>Published card</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <PublishedCardFace
                              kind={props.kind}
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
      </TableTop>
    </Page>
  );
};

export { CardEditorPage };
