import { useAuth } from '@application';
import { Link } from '@tanstack/solid-router';
import { Show } from 'solid-js';
import type { JSX } from 'solid-js';
import singleTile from '../../../assets/singleTile.png';

const cta =
  'inline-flex min-h-11 items-center justify-center rounded-sm px-5 py-2.5 font-display text-sm tracking-widest uppercase no-underline transition hover:-translate-y-px motion-reduce:transition-none motion-reduce:hover:translate-y-0';
const ctaPrimary = `${cta} border border-bronze bg-bronze text-bronze-ink hover:bg-[color-mix(in_oklab,var(--color-bronze)_82%,white)]`;
const ctaGhost = `${cta} border border-ink/10 bg-paper/70 text-ink hover:border-ink/30 hover:bg-paper`;

export function HomeHero(): JSX.Element {
  const auth = useAuth();

  return (
    <section
      class="texture-limestone relative isolate grid min-h-full items-end overflow-hidden bg-limestone text-ink"
      aria-label="Prevail"
    >
      <div
        class="absolute inset-0 z-0 animate-field-drift bg-size-[5.5rem_5.5rem] bg-repeat opacity-20 motion-reduce:animate-none"
        style={{ 'background-image': `url(${singleTile})` }}
        aria-hidden="true"
      />
      <div
        class="absolute inset-0 z-1 animate-veil bg-[linear-gradient(180deg,transparent,transparent_62%,color-mix(in_oklab,var(--color-limestone)_78%,transparent)),radial-gradient(90%_70%_at_12%_100%,color-mix(in_oklab,var(--color-bronze)_16%,transparent),transparent_60%)] motion-reduce:animate-none"
        aria-hidden="true"
      />
      <div class="relative z-2 flex max-w-160 flex-col gap-4 px-[clamp(2rem,6vw,4.5rem)] pt-[clamp(2rem,6vw,4.5rem)] pb-[clamp(2.5rem,8vh,5rem)]">
        <h1 class="m-0 animate-rise font-display text-[clamp(3.5rem,12vw,7.5rem)] leading-[0.92] font-normal tracking-wide uppercase motion-reduce:animate-none">
          Prevail
        </h1>
        <p class="m-0 max-w-[22ch] animate-rise font-display text-[clamp(1.35rem,3vw,1.85rem)] leading-snug font-normal tracking-wide text-ink [animation-delay:120ms] motion-reduce:animate-none">
          Ancient Battles
        </p>
        <p class="m-0 max-w-[38ch] animate-rise font-body text-[clamp(1.05rem,2vw,1.2rem)] leading-snug text-ink [animation-delay:220ms] motion-reduce:animate-none">
          A square-grid wargame driven by command cards — author units and
          armies, then take a seat against the bot.
        </p>
        <div class="mt-1 flex flex-wrap gap-3 animate-rise [animation-delay:320ms] motion-reduce:animate-none">
          <Show
            when={!auth.isLoading() && auth.isAuthenticated()}
            fallback={
              <button type="button" class={ctaPrimary} onClick={auth.login}>
                Log in to play
              </button>
            }
          >
            <Link to="/play" class={ctaPrimary}>
              Play
            </Link>
          </Show>
          <Link to="/cards" class={ctaGhost}>
            Browse cards
          </Link>
        </div>
      </div>
    </section>
  );
}
