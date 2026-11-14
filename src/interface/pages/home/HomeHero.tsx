import { useAuth } from '@application';
import { Link } from '@tanstack/solid-router';
import { Show } from 'solid-js';
import type { JSX } from 'solid-js';

const cta =
  'inline-flex min-h-11 items-center justify-center px-5 py-2.5 font-display text-sm tracking-wide uppercase no-underline transition-[background-color] focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none';
const ctaPlay = `${cta} metal-plate metal-gold focus-visible:outline-side-black`;
const ctaBrowse = `${cta} metal-plate metal-bronze focus-visible:outline-side-white`;

/**
 * First screen. The plaster is the page ground, so this section paints none.
 * Play is the reserved gold plate. Browsing the cards is iron.
 */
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
        <p class="m-0 max-w-[38ch] animate-rise font-body text-[clamp(1.05rem,2vw,1.2rem)] leading-snug text-side-black [animation-delay:220ms] motion-reduce:animate-none">
          A square-grid wargame driven by command cards — author units and
          armies, then take a seat against the bot.
        </p>
        <div class="mt-1 flex animate-rise flex-wrap gap-3 [animation-delay:320ms] motion-reduce:animate-none">
          <Show
            when={!auth.isLoading() && auth.isAuthenticated()}
            fallback={
              <button type="button" class={ctaPlay} onClick={auth.login}>
                Log in to play
              </button>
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
