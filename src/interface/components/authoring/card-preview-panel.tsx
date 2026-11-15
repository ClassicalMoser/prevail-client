import { svgToDataUrl } from '@interface/lib';
import { Card, CardContent, CardHeader, CardTitle } from '../card';
import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

/** The editor's preview of the card as it will print, or why it cannot be drawn. */
export const CardPreviewPanel = (props: {
  /** The card drawn as SVG text; `undefined` until a preview has been made. */
  svg: Accessor<string | undefined>;
  /** What the preview shows, for the image's alt text: which kind of card. */
  alt: string;
  /** Why the preview could not be drawn; shown in place of the card. */
  errorMessage?: Accessor<string | undefined>;
}): JSX.Element => (
  // Mounted by `CardEditorPage`. Nothing is shown until there is a preview or a
  // reason there is none.
  <Show
    when={props.svg() !== undefined || props.errorMessage?.() !== undefined}
  >
    <Card surface="leather">
      <CardHeader>
        <CardTitle>Preview</CardTitle>
      </CardHeader>
      <CardContent class="flex flex-col gap-4">
        <Show
          when={props.errorMessage?.() === undefined}
          // TODO(wrong): a failed preview is plain text with no `role="alert"`. Settle with the live region decision in `RootLayout`.
          fallback={
            <p class="text-destructive text-sm">{props.errorMessage?.()}</p>
          }
        >
          <Show when={props.svg()}>
            {(svg) => (
              <img
                src={svgToDataUrl(svg())}
                alt={props.alt}
                class="mx-auto max-h-120 w-full max-w-md object-contain"
              />
            )}
          </Show>
        </Show>
      </CardContent>
    </Card>
  </Show>
);
