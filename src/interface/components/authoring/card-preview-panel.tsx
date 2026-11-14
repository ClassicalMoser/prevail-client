import { svgToDataUrl } from '@interface/lib';
import { Card, CardContent, CardHeader, CardTitle } from '../card';
import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

/** The editor's preview of the card as it will print, or why it cannot be drawn. */
export const CardPreviewPanel = (props: {
  svg: Accessor<string | undefined>;
  /** What the preview shows, for the image's alt text: which kind of card. */
  alt: string;
  errorMessage?: Accessor<string | undefined>;
}): JSX.Element => (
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
