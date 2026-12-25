import { For, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { PublishedCardFace } from '../authoring/PublishedCardFace';
import { Drawer } from './Drawer';
import type { CardPin, PinnedCard } from './useCardPin';

/**
 * A pinned card at full size, in the drawer at the right of a page's lists,
 * or along its foot when the page is narrow. Its name heads the drawer;
 * under the face, the same control its row has, so the player need not
 * close the drawer to act on the card. It appears with the first
 * card pinned and stays, shut or out, holding the last.
 */
// Mounted by `CardBrowserPage` and `ArmyEditorForm`, inside a `DrawerHost`.
function CardDrawer(props: {
  /** The page's pin, from `useCardPin`. */
  pin: CardPin;
  /** The row's own control for the card, such as a count or an edit link. */
  controls?: (card: Accessor<PinnedCard>) => JSX.Element;
}): JSX.Element {
  return (
    <Show when={props.pin.card()}>
      {(card) => (
        <Drawer
          drawer={props.pin.drawer}
          place="rightFoot"
          label="Pinned card"
          heading={
            // A card's name is lettered in Cinzel wherever it is shown.
            <span class="font-display tracking-wide">{card().name}</span>
          }
        >
          {/*
            The face is a picture of the card. Its text equivalent is the
            row's marks, each read by its label, so a screen reader hears what
            the eye reads on the row. The figure is a size container, so the
            face fits the drawer's height as well as its width.
          */}
          <figure class="@container-size flex min-h-0 flex-1 items-center justify-center">
            <PublishedCardFace
              kind={card().kind}
              id={card().id}
              version={card().version}
              name={card().name}
              size="full"
            />
            <figcaption class="sr-only">
              <ul>
                <For each={card().marks}>{(mark) => <li>{mark.label}</li>}</For>
              </ul>
            </figcaption>
          </figure>
          <Show when={props.controls}>
            {(controls) => (
              <div class="flex shrink-0 justify-center">{controls()(card)}</div>
            )}
          </Show>
        </Drawer>
      )}
    </Show>
  );
}

export { CardDrawer };
