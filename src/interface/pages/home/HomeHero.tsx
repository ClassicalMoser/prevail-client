import { useAuth } from '@application';
import { Button, buttonVariants } from '@interface/components';
import { Link } from '@tanstack/solid-router';
import { Show } from 'solid-js';
import type { JSX } from 'solid-js';

const ctaPlay = buttonVariants({ variant: 'gold', size: 'xl' });
const ctaBrowse = buttonVariants({ variant: 'bronze', size: 'xl' });

/**
 * First screen. The plaster is the page ground, so this section paints none.
 * Play is the reserved gold plate. Browsing the cards is bronze.
 */
// Called by `HomePage`. It reads `useAuth` so the invitation is Play for a
// signed-in visitor and a login for anyone else.
export function HomeHero(): JSX.Element {
  const auth = useAuth();

  return (
    <section
      class="grid min-h-full items-end text-side-black"
      aria-label="Prevail"
    >
      <div class="flex max-w-160 flex-col gap-4 px-[clamp(2rem,6vw,4.5rem)] pt-[clamp(2rem,6vw,4.5rem)] pb-[clamp(2.5rem,8vh,5rem)]">
        <h1 class="m-0 animate-rise font-display text-[clamp(3.5rem,12vw,7.5rem)] leading-[0.92] font-normal tracking-wide uppercase text-minium motion-reduce:animate-none">
          Prevail
        </h1>
        <p class="m-0 max-w-[22ch] animate-rise font-display text-[clamp(1.35rem,3vw,1.85rem)] leading-snug font-normal tracking-wide text-side-black [animation-delay:120ms] motion-reduce:animate-none">
          Ancient Battles
        </p>
        {/* TODO(wrong): running text lettered on bare plaster. MATERIALS: on bare plaster only inscriptions; anything read goes on a `record`. Settle by laying this lede on a record. */}
        <p class="m-0 max-w-[38ch] animate-rise text-[clamp(1.05rem,2vw,1.2rem)] leading-snug text-side-black [animation-delay:220ms] motion-reduce:animate-none">
          A square-grid wargame driven by command cards — author units and
          armies, then take a seat against the bot.
        </p>
        <div class="mt-1 flex animate-rise flex-wrap gap-3 [animation-delay:320ms] motion-reduce:animate-none">
          {/* Gold is the one invitation on a page: Play for a signed-in */}
          {/* visitor, or the login that leads to it. Browsing is bronze, an */}
          {/* ordinary action. */}
          <Show
            when={!auth.isLoading() && auth.isAuthenticated()}
            fallback={
              <Button variant="gold" size="xl" onClick={auth.login}>
                Log in to play
              </Button>
            }
          >
            <Link to="/play" class={ctaPlay}>
              Play
            </Link>
          </Show>
          <Link to="/cards" class={ctaBrowse}>
            Browse cards
          </Link>
        </div>
      </div>
    </section>
  );
}
