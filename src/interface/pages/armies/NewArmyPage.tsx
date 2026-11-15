import { useCreateOwnedArmyMutation } from '@application';
import { useNavigate } from '@tanstack/solid-router';
import { createSignal, onMount, Show } from 'solid-js';
import type { JSX } from 'solid-js';

/** Creates an owned army, then opens the editor. The mode lens lives on that page. */
// Mounted by `routeTree` at `/armies/new`. It calls
// `useCreateOwnedArmyMutation`; the visitor sees a short wait and is moved on,
// or sees why the army was not made.
export function NewArmyPage(): JSX.Element {
  const create = useCreateOwnedArmyMutation();
  const navigate = useNavigate();
  const [errorMessage, setErrorMessage] = createSignal<string | undefined>();

  // The page does its work on arrival: an army is made once, when the page
  // opens, with no form to fill in first.
  onMount(() => {
    create.mutate(undefined, {
      onSuccess: (armyId) => {
        // `replace` so Back from the editor does not land here and make a
        // second army.
        navigate({
          to: '/armies/$armyId',
          params: { armyId },
          replace: true,
        });
      },
      onError: (error) => {
        console.error(error);
        setErrorMessage(error.message);
      },
    });
  });

  return (
    // TODO(wrong): no `<main>` and no `h1`, and the wait and the error are plain text with no `role="alert"`. Settle by a `Page` with a heading and the error in a notice that is announced.
    <Show
      when={errorMessage()}
      fallback={<p class="text-muted-foreground p-4">Creating army…</p>}
    >
      {(message) => <p class="text-destructive p-4">{message()}</p>}
    </Show>
  );
}
