# Materials

The interface is made of things. Every surface is a material, every mark on it was made some way, and one light falls on all of it. This file is the standard for how that looks and why. The hard rules are also in [`UI.md`](./UI.md); the tokens and utilities live in [`src/styles/app.css`](./src/styles/app.css).

The game spans the bronze age to the Renaissance under one set of rules, and so does this. It is not a period costume. It is not Roman, medieval, or any one place. The aim is to be true to how made things behave, because the material world has always been deeper and broader than the digital one.

## A surface

Every element answers five questions. If one can't be answered, it is flat UI.

- **Material**: what it is made of. Decides grain and edges.
- **Finish**: how it is coloured. Raw, dyed, painted, or gilded.
- **Mark**: how its letters were made. Cut, painted, written, stitched, stamped.
- **Light**: one source, from the upper left. Decides depth.
- **State**: what touching it does to it.

## Permanence

From most lasting to least: stone and plaster, metal, wood, leather, cloth.

- A piece rests on its equal or on something more lasting. Never plaster on leather, never stone on wood
- The more permanent a thing is in the interface, the further toward stone it sits
- Metal instruments are fittings, not surfaces. A plate or a stud is attached to leather the way a buckle or a shield boss is, so metal on leather is fine
- Cloth is the least lasting, so it may lie on anything. A list that opens over any surface is cloth

## Materials and their roles

| Material  | Made with                                         | Role                                                             | Letters           |
| --------- | ------------------------------------------------- | ---------------------------------------------------------------- | ----------------- |
| Plaster   | `texture-stone-60` on `bg-plaster`                | The page ground, and a notice (`Card` `notice`)                  | Inscriptions only |
| Wood      | `texture-wood-15` on `bg-wood`                    | The play table, and furniture (`Card` `table`, `TableTop`)       | None on bare wood |
| Pale hide | `texture-leather-30` on `bg-leather`, or `record` | Anything read: running text, list rows, forms (`Card` `leather`) | Dark              |
| Dyed hide | `texture-leather-15` or `-30` on a dye            | Folios and bars: woad, purple, madder (`Card` `folio`)           | Light             |
| Cloth     | `texture-fabric-*` on a dye                       | The banner nav, the select list, seat mats, initiative tags      | By its dye        |
| Metal     | `metal-plate` and a metal                         | Instruments: plates, studs, the coin                             | By its metal      |
| Paper     | `bg-paper`                                        | A printed card. Nothing else                                     | Ink               |

- Wood is natural oak: a working table before stain and varnish. Not blond, which reads as a modern floor, and not dark stained, which is furniture from after the period
- Wood is always bounded, sized like furniture. It is never a page ground
- A working page is one table top (`TableTop`), and the whole of its work lies on it: its title on a bronze plate at the head (`TitlePlate`, since bare wood takes no lettering), its actions at the head's right, its pieces (a folio, a form's sheets, a preview) with oak showing between them, and any closing actions at the foot. The board is a working surface, not a frame: nothing fills it edge to edge, and nothing a page works on sits beside it on the stone. The card browser, the armies list, the lobby, the army builder, and the card editors are each one table
- A page with no work on it (a sign-in, an error) has no table: its title is an inscription on the stone (`PageHeader`)
- Paper is not a default ground. Tan paper everywhere is monotonous, cliché, and hard to read

## Colour

Colour is a substance: an earth, a dye, a mineral, a metal. How rare it was carries meaning.

- **Earths and raw materials**: the everyday. Plaster, oak, undyed hide
- **Dyes**: identity and category. Madder, the house red (the banner, card backs, initiative tags, army folios), woad (command cards, the play bars), shellfish purple (unit cards), iron-gall black (the select), weld (a selected row)
- **Minium**: the red painted into cut letters. Inscriptions are filled with it
- **Metals**: actions, ranked by worth. See [Controls](#controls)

Rules:

- Dyes are dark and muted. That gives light letters their contrast, and it suits a contemporary eye
- Each kind of thing keeps its dye wherever it appears. Command cards are woad in the card browser and the army builder alike (`CARD_KIND_DYES`)
- Bound a colour to its object. Full-width bands of colour stack into flags (red, white, and green read as Hungary)
- Green earth was tried and rejected

## Tincture and contrast

The heraldic rule of tincture: metal on colour, or colour on metal. Never colour on colour, never metal on metal. It is a contrast rule, and it holds with WCAG rather than against it.

- A dark ground is a colour, so its letters are metal: white or gold. `ground-dark` sets the inks for everything inside it
- A light ground is a metal, so its letters are a colour: black, or a deep dye such as minium. `ground-light` puts the inks back for a light surface set on a dark one
- No mid-value ground carries text. Tan at 0.75 is neither metal nor colour, and nothing reads cleanly on it
- Coloured lettering is allowed wherever tincture and contrast allow it
- Contrast is measured on the letters' fill against the ground. A cut or embossed effect only adds to it; it never makes text readable on its own
- Text inside a ground reads the variables (`text-foreground`, `text-muted-foreground`, `text-destructive`), not a fixed black, so it follows the ground

## Lettering

How a letter was made decides where it may go.

- On bare stone or plaster, only inscriptions: the title of a page with no work on it, in Cinzel, filled with minium. A working page's title is a plate on its table
- On bare wood, nothing. Lettering on the table goes on a record or tag laid on it
- Anything read rather than glanced at goes on a record: a strip of pale hide (`record`)
- Three faces, each kept to its job:
  - Cinzel: inscriptions, titles, a card's name, and the few words of a plate or a tab. A card's name on a row is lettered in minium
- On a card row the name and the command are both rubricated in minium; the typeface tells them apart, Cinzel for the name and Ysabeau a step larger, at medium, for the command
- Lettering takes the colour of an ink or a pigment, never a dye: iron-gall and carbon black for writing, minium for rubrics and inscriptions. A dye colours cloth and hide, not letters
  - Ysabeau Office: the page's face, everything read, every value a reader writes or chooses. Its figures are lining and tabular, so values line up. Never a heading, and never heavier than medium: set large or bold it turns cartoonish. Counts and figures, a tag's number included, are Ysabeau at medium
  - Pagella, regular only (its bold is heavy and its bold figures worse): the form's own words, its labels, legends, and hints, set apart from the values in Ysabeau; and headers (`heading`): a section's title, a table's column headings, a lead word. Plain, not small caps, which crowded Cinzel's look
- Centred, tracked text takes an indent equal to its letter-spacing, which otherwise trails after the last letter
- Light letters on a dark ground look heavier than dark letters on a light one. Dark letters on silver and gold take a hairline stroke in their own colour; Cinzel has no heavier cut

## Light and edges

One light, from the upper left, everywhere. An edge is shade, never a stroke.

- `raised`: lit top and left, shaded bottom and right, a short shadow. A panel, a row, a record, a plate
- `sunk`: the reverse, with a clear floor so the host shows through a step darker. A field you type into
- `lifted`: a deeper, softer shadow. A layer that floats over the surface: a select list, a popover
- `groove-*`: a shaded wall and a lit one, a pixel each. A divider
- `edge-square`: a thin arris for a band, such as a bar
- Lighting is gradient layers under the texture, so the grain carves it. Never an inset shadow: it paints above the background, where the grain can't reach it
- No `border` or `ring` for structure. A focus ring is not structure, and it stays
- Focus is one indicator everywhere (`focus-ring`): a light ring against the edge and a dark outline beyond it, so one of the two contrasts on any ground. A control does not choose its own focus colour
- In forced colours (Windows High Contrast) shadows and backgrounds are replaced, so every edge would vanish. Plates, fields, panels, and tabs draw a system-colour outline there instead
- A lit surface is square: a straight gradient can't follow a radius. A round one lights with off-centre radial gradients (`metal-round`)
- Corners are cut edges (`--radius` 0.125rem), not soft app corners
- Relief stays below the grain in weight. If the shading reads before the material, it is too strong
- A lit edge needs room to show: no lettered ground so near white that its light lip disappears

## Textures

The textures are hand-written SVG filters, baked to WebP height maps in `src/assets/textures/`. The filters are kept beside them in `source/`; the client never loads them. They are worked on in `svglab/` (untracked); see `svglab/BAKED.md`.

- Tiers are 7, 15, 30, 60, and 100. The tier is the strength, baked into the alpha. Pick it by file; never add an opacity on top
- One utility per file: `texture-{material}-{tier}`. Tailwind emits only the ones a page uses, and the browser fetches only those
- Soft-light shows least near black and near white. Grounds there take a higher tier
- Prefer one tier per material per view. Each tier is its own decoded bitmap
- Everything is one stack of background layers (`surface`): the texture, four edge lips, a face. No pseudo-element overlays; they force `position: relative` and `isolation` onto layout
- Every name in the stack is a registered, typed custom property. A new one must not reuse a name a component already uses: `--face` was once the hand's card width, and registering it as an image broke the hand

## Controls

Behaviour says a thing is a control: it rises, catches more light on hover, sinks when pressed, shows a focus ring, and takes the pointer. Nothing that isn't a control does any of that. Material says what kind of control it is and how much it matters.

- **Metal plates** do something. The order is the old order of the metals:
  - `gold`: the one invitation on a page. Black letters
  - `silver`: the main action in its context. Black letters
  - `bronze`: every other action, and the default. White letters
  - `iron`: destroys something. Iron is Mars, the blade. White letters. The label still says what goes; the metal is the second signal. An action that can be undone is not destructive
- Gold and silver are heraldic metals, so they take a colour. Bronze and iron are dark working metals, lettered white, which is the most faithful to worked metal
- A plate's face is convex: a bright catch at the top, its own colour through the middle where the letters sit, shade toward the bottom
- A disabled plate is dulled, never faded. Translucent metal reads as a ghost
- **Tabs** switch what a whole panel shows: `FolioTabs`, fore-edge tabs on a dyed folio. The folio takes the chosen tab's dye. Anything scoped to the tab lives inside its folio
- **Rows** are records you pick by clicking them. A selected row is dyed weld
- **A select** is a strap of black-dyed hide with a bronze stud for the chevron. Its list is black cloth, lifted. The strap stays pressed while the list is open
- **Fields** are sunk. A checkbox is a small well that holds a bronze inlay when checked
- **A number field** is a well sized to its number, with a bronze stud either side to step it. In a column of them the label sits left and the field right, like a stat sheet
- **A combobox** is a select you type into, for a list too long to scan. It is a field, so its input is sunk; a bronze stud beside it opens the select's black cloth list
- **Metal that isn't a control** is not a plate: a fitting, a stud, a coin, a rim. It doesn't answer the pointer
- There is no flat button. Every `Button` is a metal plate
- Draw the widget ourselves whenever accessibility, semantics, and web standards survive. A platform menu we can't style is a hole in the material

## Don't

- A flat colour with no material
- A stroke for structure
- An opacity on a texture tier
- A pseudo-element texture overlay
- An inset shadow for lighting
- Tan paper as a default ground
- A modern craft as an analogue: gilt tooling, pyrography, print
- Period costume: a motif that pins the game to one culture
- Something more lasting laid on something less
- Lettering on bare wood, or on bare stone below an inscription
- Text on a mid-value ground
- Full-width bands of colour
