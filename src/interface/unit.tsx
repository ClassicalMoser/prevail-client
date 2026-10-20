import type { UnitFacing } from '@classicalmoser/prevail-rules/domain';
import type { UnitMarkTemplate } from '@application';
import { createUniqueId, Show } from 'solid-js';
import type { JSX } from 'solid-js';

const facingTransform: Record<UnitFacing, string> = {
  north: '[transform:rotate(0deg)]',
  northEast: '[transform:rotate(45deg)_translate(0,25%)]',
  east: '[transform:rotate(90deg)]',
  southEast: '[transform:rotate(135deg)_translate(0,25%)]',
  south: '[transform:rotate(180deg)]',
  southWest: '[transform:rotate(225deg)_translate(0,25%)]',
  west: '[transform:rotate(270deg)]',
  northWest: '[transform:rotate(315deg)_translate(0,25%)]',
};

/**
 * Engaged half. The long edge is the cut of a regular octagon.
 * Translate first so that edge lies on the cell centre, then rotate the
 * facing around that centre. Scale keeps the vertices inside the cell.
 */
const engagedTransform: Record<UnitFacing, string> = {
  north: '[transform:scale(0.92)_rotate(0deg)_translate(0,50%)]',
  northEast: '[transform:scale(0.92)_rotate(45deg)_translate(0,50%)]',
  east: '[transform:scale(0.92)_rotate(90deg)_translate(0,50%)]',
  southEast: '[transform:scale(0.92)_rotate(135deg)_translate(0,50%)]',
  south: '[transform:scale(0.92)_rotate(180deg)_translate(0,50%)]',
  southWest: '[transform:scale(0.92)_rotate(225deg)_translate(0,50%)]',
  west: '[transform:scale(0.92)_rotate(270deg)_translate(0,50%)]',
  northWest: '[transform:scale(0.92)_rotate(315deg)_translate(0,50%)]',
};

/** Footprint from the unit templates, in the 16×8 view box. */
const bodyPath =
  'm 0.077594,0.077595 v 3.249359 l 4.640907,4.595451 h 6.562998 l 4.640907,-4.595451 v -3.24936 z';

/** Banner from the templates. Artwork is clipped to this shape. */
const bannerPath =
  'm 5.504082,0.459028 v 2.945733 c 0,0 0.0051,1.480265 0.45529,2.016921 0.450194,0.536641 2.040547,0.928792 2.040628,0.928811 8.1e-5,-1.9e-5 1.590433,-0.39217 2.040628,-0.928811 0.450207,-0.536656 0.45529,-2.016921 0.45529,-2.016921 V 0.459028 H 8 Z';

/** Tight box of the banner in the 16×8 view box. */
const bannerBounds = {
  x: 5.504,
  y: 0.459,
  width: 4.992,
  height: 5.892,
};

/** Illustration height as a fraction of the banner, so the flag edge stays visible. */
const bannerImageScale = 0.85;

const bannerImage = {
  x: bannerBounds.x + (bannerBounds.width * (1 - bannerImageScale)) / 2,
  y: bannerBounds.y + (bannerBounds.height * (1 - bannerImageScale)) / 2,
  width: bannerBounds.width * bannerImageScale,
  height: bannerBounds.height * bannerImageScale,
};

const sideInk: Record<UnitMarkTemplate['ink'], string> = {
  white: 'var(--color-side-white)',
  black: 'var(--color-side-black)',
};

function inkColor(template: UnitMarkTemplate): string {
  const color = sideInk[template.ink];
  return color;
}

/**
 * Rim behind a commanded token. Gold on both sides.
 * A white rim turns a black token into a white one. The token ink stays the side.
 */
const commandRim = 'var(--color-selected)';

export const UnitComponent = (props: {
  facing: UnitFacing;
  template: UnitMarkTemplate;
  imageUrl: string | null;
  /** One half of an engaged pair, joined into a centred octagon. */
  engaged?: boolean;
  label: string;
  pending?: boolean;
  /** Issued a command this round. The cell name says which command. */
  commanded?: boolean;
  onHoverStart?: (el: HTMLElement) => void;
  onHoverEnd?: () => void;
}): JSX.Element => {
  const bannerClipId = createUniqueId();

  return (
    <div
      class={`pointer-events-none absolute top-1/4 left-0 z-100 h-auto w-full max-h-full ${props.engaged === true ? engagedTransform[props.facing] : facingTransform[props.facing]}${props.pending === true ? ' opacity-70 drop-shadow-[0_0_0.2rem_color-mix(in_oklab,var(--color-selected)_85%,transparent)]' : ''}${props.template.ink === 'white' ? ' drop-shadow-[0_0_0.08rem_color-mix(in_oklab,var(--color-side-black)_90%,transparent)]' : ''}`}
      onMouseEnter={(event) => {
        props.onHoverStart?.(event.currentTarget);
      }}
      onMouseLeave={() => {
        props.onHoverEnd?.();
      }}
    >
      <span class="sr-only">{props.label}</span>
      <svg viewBox="0 0 16 8" class="block h-auto w-full" aria-hidden="true">
        <defs>
          <clipPath id={bannerClipId} clipPathUnits="userSpaceOnUse">
            <path d={bannerPath} />
          </clipPath>
        </defs>
        <Show when={props.commanded === true}>
          <path
            d={bodyPath}
            fill="none"
            stroke={commandRim}
            stroke-width="0.4"
          />
        </Show>
        <path
          d={bodyPath}
          fill="none"
          stroke={inkColor(props.template)}
          stroke-width="0.155189"
        />
        <Show
          when={props.template.nameLines === 'two'}
          fallback={
            <rect
              x="0.590767"
              y="1.570381"
              width="14.818464"
              height="0.5603621"
              fill={inkColor(props.template)}
            />
          }
        >
          <path
            d="m 0.59082,0.676758 v 0.560221 h 14.81836 v -0.560221 z m 0,1.833333 v 0.560384 h 14.81836 v -0.560384 z"
            fill={inkColor(props.template)}
          />
        </Show>
        <rect
          x="5.953897"
          y="6.51716"
          width="4.092205"
          height="0.60550779"
          fill={inkColor(props.template)}
        />
        <path d={bannerPath} fill="var(--color-banner)" />
        <Show when={props.imageUrl}>
          {(src) => (
            <image
              href={src()}
              x={bannerImage.x}
              y={bannerImage.y}
              width={bannerImage.width}
              height={bannerImage.height}
              preserveAspectRatio="xMidYMid slice"
              clip-path={`url(#${bannerClipId})`}
            />
          )}
        </Show>
        <path
          d={bannerPath}
          fill="none"
          stroke="var(--color-side-black)"
          stroke-width="0.15748"
        />
      </svg>
    </div>
  );
};
