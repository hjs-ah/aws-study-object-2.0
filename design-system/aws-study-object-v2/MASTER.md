# Design System Master File — AWS Study Object v2

> **LOGIC:** When building a specific page, first check `design-system/aws-study-object-v2/pages/[page-name].md`.
> If that file exists, its rules **override** this Master file. If not, follow the rules below.

**Product:** Interactive AWS architecture practice tool. User picks an MVP scenario → places service nodes on a canvas → gets a verdict with explanations. The landing page (`src/`) presents v1–v3 of the learning object.
**Generated:** 2026-12-17 by ui-ux-pro-max (`"developer education presentation dark" --design-system --variance 3 --motion 5`), then edited by hand. Edits are listed under *Deviations from generator*.
**Stack:** React 18 + Vite, plain CSS (`src/styles.css`). No GSAP, no Tailwind.
**Token files:** `tokens.json` (W3C DTCG, source of truth). Run `python3 design-system/aws-study-object-v2/build_preview.py design-system/aws-study-object-v2` after any change; it regenerates `tokens.css` and `preview.html`. The app imports `tokens.css` in `src/main.jsx`.
**Style:** Minimalism & Swiss Style. **Light by default**, dark grey as an alternate theme. Square UI, Inter, greyscale with brown as the brand color and orange as a rare highlight.

---

## Deviations from generator (and why)

| Generator said | Master says | Why |
|---|---|---|
| Heading font JetBrains Mono, body IBM Plex Sans | **Inter** everywhere | Owner direction (2026-12-17): sans-serif, Inter as the main UI font |
| Dark mode default | **Light default**, dark grey via `data-theme="dark"` | Owner direction |
| Slate-blue neutrals, green CTA | Pure greyscale neutrals, **brown primary (dominant)**, **orange accent (sparing)** | Owner direction. Green stays only as verdict "pass" |
| Rounded cards and buttons (8–16px) | **Square corners** (`--radius-ui: 0`) on all UI chrome; canvas nodes and canvas background keep `--radius-node: 12px` | Owner direction |
| Pill nav with filled current item | Square nav, current item **bold + orange** with a **sliding orange underline** | Owner direction |
| Warning amber | Yellow (dark) / dark amber (light) | Kept distinct from the orange accent |
| One border for everything | `--color-border` (decorative) + `--color-border-strong` for interactive edges | Control boundaries need 3:1 (WCAG 1.4.11) |
| GSAP stagger, `back.out` | CSS keyframes (see Motion) | GSAP not installed; overshoot reads sloppy on a diagram tool |
| "FAQ/Documentation Landing" pattern | Loader → Home → Framed View → Verdict flow (below) | Generator pattern didn't fit an interactive tool |

---

## Color

Two themes share the same token names. `:root` is light; `[data-theme="dark"]` swaps in the dark greys. Orange is darker in light mode (`#C2410C`) because the bright orange is only 2.5:1 on white.

| Role | Variable | Light | Dark | Use |
|---|---|---|---|---|
| **Greyscale** |||||
| Background | `--color-background` | `#F5F5F5` | `#141414` | Page / stage |
| Foreground | `--color-foreground` | `#171717` | `#F5F5F5` | Body text |
| Card | `--color-card` | `#FFFFFF` | `#1F1F1F` | Thumbnails, panels, framed view, nav |
| Muted | `--color-muted` | `#E8E8E8` | `#2B2B2B` | Thumbnail art, frame bar, hover fills |
| Muted Foreground | `--color-muted-foreground` | `#595959` | `#A3A3A3` | Secondary text, idle nav items |
| Border | `--color-border` | `#DCDCDC` | `#3A3A3A` | Decorative dividers only |
| Border Strong | `--color-border-strong` | `#7A7A7A` | `#737373` | Inputs, canvas node outlines, any control edge |
| Ring | `--color-ring` | `#171717` | `#FFFFFF` | Focus ring |
| **Brown — primary, dominant** |||||
| Primary | `--color-primary` | `#6F4E37` | `#6F4E37` | Brown **fills** only: primary buttons, skip link, badges |
| On Primary | `--color-on-primary` | `#FFFFFF` | `#FFFFFF` | Text on brown |
| Primary Soft | `--color-primary-soft` | `#806046` | `#C9A27E` | Brown **text and strokes** in both themes: eyebrows, links, selected tab, Plan headings, thumbnail hover border, node icons |
| Secondary | `--color-secondary` | `#EADFD5` | `#3E2C20` | Status chips, secondary buttons |
| On Secondary | `--color-on-secondary` | `#3E2C20` | `#F5F5F5` | Text on secondary |
| **Orange — accent, sparing** |||||
| Accent | `--color-accent` | `#C2410C` | `#F08A24` | Active nav item + its underline, loader bar, the one key action per view, selected node outline |
| On Accent | `--color-on-accent` | `#FFFFFF` | `#141414` | Text on orange |
| **Verdict** (meaning only) |||||
| Success | `--color-success` | `#15803D` | `#22C55E` | Verdict "pass", correct edge |
| Warning | `--color-warning` | `#A16207` | `#FACC15` | "Works, with issues", draft banner |
| Destructive | `--color-destructive` | `#B91C1C` | `#F87171` | Verdict "fail", invalid connection, delete |

**Proportion:** roughly 80% greyscale, 15% brown, 5% orange. If orange appears more than once or twice in a view, demote the extras to brown.
**Do not put orange on brown** (1.4:1 light, 3.0:1 dark).
**Rule:** color never carries meaning alone. Every verdict state also has an icon and a word (see Verdict).

## Typography

- **Family:** Inter (400/500/600/700/800), fallback `system-ui, sans-serif`. Use `font-variant-numeric: tabular-nums` for scores and costs.
- **Import:** `https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap` (in `index.html`)

| Use | Size | Weight / tracking |
|---|---|---|
| Loader word (all caps) | `clamp(2.2rem, 7vw, 4.5rem)` | 800, +0.2em, uppercase |
| Display (home title, verdict headline) | `clamp(2.6rem, 6vw, 4rem)` | 800, -0.03em, line-height 1.05 |
| H1 (framed view title) | `1.5rem` | 700, -0.01em |
| H2 (panel titles) | `1.6rem` | 700 |
| Body | `1rem` (16px min) | 400, line-height 1.55–1.6 |
| Small (labels, node names, nav names) | `0.875rem` | 500 |
| Eyebrow | `0.8rem` | 600, +0.14em, uppercase, `--color-primary-soft` |

- Explanation text max width `68ch`.

## Shape, spacing, shadow

| Token | Value | Use |
|---|---|---|
| `--radius-ui` | `0px` | **Everything** except the two below: nav, items, buttons, thumbnails, chips, tabs, frame, inputs, banners, skip link |
| `--radius-node` | `12px` | Canvas nodes and the canvas background only (node icon tiles use 8px) |
| Spacing | 4 / 8 / 16 / 24 / 32 / 48 / 64 px | |
| Frame shadow | `0 24px 64px rgba(0,0,0,0.12)` | Framed view only |

Surfaces separate by step (`background` → `card` → `muted`) and a 1px border, not by shadow.

## Motion

| Token | Value | Use |
|---|---|---|
| `--ease` | `cubic-bezier(0.22, 0.8, 0.24, 1)` | All UI motion |
| Fast | `150–200ms` | Hover, color changes |
| Underline | `350ms` | Nav underline slide |
| Stage | `700ms` | Nav center→top |
| Enter | `900ms` | First-load blur-in |

- **Loader (first load):** the all-caps word "AWS STUDY" in Inter 800. Letters blur in staggered 60ms each; a 120×2px bar fills in orange underneath. At 1.4s the loader blurs out (0.4s), then the hero, nav and thumbnails blur in. Total ≈1.8s. It has `role="status"` with visually hidden "Loading AWS Study". **Skipped entirely under reduced motion.**
- **Blur-in:** `opacity 0→1`, `filter: blur(14px)→0`, `translateY(10px)→0`. Thumbnails stagger 140ms.
- **Exit is faster than enter.**
- Animate only `transform`, `opacity`, `filter`. Never `width`/`height`/`left` (the nav underline uses `translateX` + `scaleX`).
- **Reduced motion:** all animation and transition durations collapse to ~0; the underline and nav jump instead of slide.

---

## Required patterns

### 1. Centered navigation (blur-in) → top bar
- **Home state:** a square nav bar centered above the thumbnails. `background: color-mix(in srgb, var(--color-card) 75%, transparent)`, `backdrop-filter: blur(12px)`, 1px `--color-border`, `--radius-ui`. Blurs in 250ms after the title.
- **Framed (collapsed) state:** the same element slides to the top center (`transform`, 700ms) and stays sticky. Do not unmount and remount it, so focus and screen-reader context are kept.
- Items: **Home icon** first, then versions or sections. Idle items are `--color-muted-foreground`; hover goes to `--color-foreground`. No fills.
- **Current item** (`aria-current="page"`): **bold (700) and `--color-accent` (orange)**, with a 2px orange **underline that slides** to it (350ms, `translateX` + `scaleX` on one absolutely positioned bar, measured from the current item's `offsetLeft`/`offsetWidth`, inset 12px each side, re-measured on resize and font load).
- Reserve each label's bold width (hidden bold `::after` copy with empty alt text) so selecting an item never shifts its neighbours.
- `<nav aria-label="Primary">`. Provide `scroll-padding-top` equal to the nav height in framed state so focused content is never hidden under it.

### 2. Home icon
- SVG (Lucide `house`, 20px, `stroke-width: 1.75`), `aria-hidden="true"`, inside a `<button>` or `<a>` with `aria-label="Home"`. Hit area 44×44px minimum.
- Visible in every state. Its action is the same as `Escape` in a framed view.

### 3. Thumbnails → framed view
- **Thumbnail:** `--color-card`, `--radius-ui` (square), 16:10 preview of the scenario's reference diagram, title (`--text-h2`), one-line goal, difficulty badge (text, not color only). Whole card is one `<a>`/`<button>`. Hover lifts with `translateY(-4px)` and a `--color-primary-soft` (brown) border; eyebrow/category text in `--color-primary-soft`. No scale, so nothing shifts layout.
- **Open:** the thumbnail expands into a framed view (FLIP: measure the thumbnail rect and animate `transform` to the frame rect). Frame is `--color-card`, `--radius-ui` (square), frame shadow, inset `--space-xl` from the viewport (`--space-md` under 768px), with the stage dimmed behind it.
- Each framed view has a URL (`#/scenario/<id>`). Back button and deep links must work.
- **Close:** Home icon, `Escape`, or browser Back. Focus returns to the thumbnail that opened it.

### 4. Presentation feel
- One idea per screen: a framed view shows a scenario, the canvas, or the verdict, never all three crammed together.
- Large display type, generous `--space-3xl` margins, brown as the recurring brand color, orange only for the single key action, no decorative gradients or glows.
- **Present mode** (`P` key or a button): hides the palette and chrome, scales the canvas to fit, and steps through verdict explanations with ←/→ like slides. Show a visible "1 / 5" step counter.

### 5. Canvas (node placement)
- Nodes **keep rounded corners** (`--radius-node`, 12px), as does the canvas background; everything around them is square.
- Nodes: `--color-card` fill, 1.5px `--color-border-strong` outline, AWS service icon + text label (always show the label). Selected: 2px `--color-accent` (orange) outline. Node service icons in `--color-primary-soft`. Invalid: `--color-destructive` dashed outline plus a ⚠ SVG icon.
- Edges: 1.5px `--color-muted-foreground`; correct after verdict = `--color-success` solid; wrong = `--color-destructive` dashed (pattern differs, not only color).
- Background grid dots in `--color-border-strong` (light) / `--color-muted` (dark).
- **Every drag has a non-drag alternative (WCAG 2.5.7):** select a palette item then press Enter/click on the canvas to place it; arrow keys move a selected node (Shift = 10× step); "Connect to…" menu on a node creates edges; Delete/Backspace removes.

### 6. Verdict
- Headline in `--text-display` with icon and word: **Pass** (success, check icon), **Works, with issues** (warning, alert icon), **Fail** (destructive, x icon).
- Below it, a list of explanations. Each item says what was right or wrong, why (the AWS reasoning), and which node(s) it refers to. Selecting an item highlights those nodes on the canvas.
- Announce the verdict via an `aria-live="polite"` region; move focus to the verdict heading (`tabindex="-1"`).

---

## Component specs

```css
.btn-primary   { background: var(--color-primary); color: var(--color-on-primary); padding: 12px 24px; min-height: 44px; border-radius: var(--radius-ui); font-weight: 600; transition: background var(--dur-fast) var(--ease), transform var(--dur-fast) var(--ease); cursor: pointer; }
.btn-primary:hover  { background: color-mix(in srgb, var(--color-primary) 85%, white); }
.btn-primary:active { transform: translateY(1px); }
.btn-secondary { background: var(--color-secondary); color: var(--color-on-secondary); border: 1px solid var(--color-border-strong); /* same box as primary */ }
.btn-accent    { background: var(--color-accent); color: var(--color-on-accent); /* same box as primary; max one per view */ }
.link          { color: var(--color-primary-soft); text-decoration: underline; text-underline-offset: 3px; }

.card  { background: var(--color-card); color: var(--color-card-foreground); border: 1px solid var(--color-border); border-radius: var(--radius-ui); padding: var(--space-lg); }

.input { background: var(--color-background); color: var(--color-foreground); border: 1px solid var(--color-border-strong); border-radius: var(--radius-ui); padding: 12px 16px; font-size: 16px; }

.frame-backdrop { background: rgba(20, 20, 20, 0.7); backdrop-filter: blur(6px); }
.frame { background: var(--color-card); border-radius: var(--radius-ui); box-shadow: 0 24px 64px rgba(0,0,0,0.12); }
.tabs button[aria-selected='true'] { color: var(--color-primary-soft); border-bottom: 2px solid var(--color-primary-soft); font-weight: 700; }
.node { border-radius: var(--radius-node); /* the only rounded UI */ }

:focus-visible { outline: 2px solid var(--color-ring); outline-offset: 3px; }
```

---

## Accessibility baseline (WCAG 2.2 AA, release-blocking)

### Contrast (measured by `build_preview.py`)
| Pair | Light | Dark | Need |
|---|---|---|---|
| Foreground / Background | 16.4 | 16.9 | 4.5 |
| Muted fg / Card | 7.0 | 6.5 | 4.5 |
| Muted fg / Muted | 5.7 | 5.6 | 4.5 |
| On-primary / Primary (brown) | 7.4 | 7.4 | 4.5 |
| Primary-soft / Background | 5.2 | 7.9 | 4.5 |
| On-secondary / Secondary | 10.1 | 12.2 | 4.5 |
| Accent (orange) / Background — active nav text, underline | 4.75 | 7.3 | 4.5 |
| On-accent / Accent | 5.2 | 7.3 | 4.5 |
| Success / Background | 4.6 | 8.1 | 4.5 |
| Warning / Card | 4.9 | 10.8 | 4.5 |
| Destructive / Card | 6.5 | 6.0 | 4.5 |
| Border-strong / Background | 3.9 | 3.9 | 3 (UI) |
| Focus ring / Background | 16.4 | 18.4 | 3 (UI) |

**Known failures (do not use):** orange on brown (1.4 light / 3.0 dark); dark-theme brown `#6F4E37` as text or stroke on the dark background (2.47). The build script prints any token pair that drops below its minimum.

New colors must be measured and added to this table before use.

### Keyboard
| Key | Context | Action |
|---|---|---|
| Tab / Shift+Tab | Everywhere | Move focus in the order below |
| Enter / Space | Thumbnail | Open framed view |
| Escape | Framed view / menu | Close the innermost layer; return focus to opener |
| Arrow keys | Canvas, node selected | Move node (Shift = large step) |
| Enter | Palette item focused | Pick up; Enter on canvas places at focus point |
| Delete / Backspace | Node selected | Remove node (announce it, Undo available) |
| P | Framed view | Toggle present mode |
| ← / → | Present mode | Previous / next explanation |

No keyboard traps outside modal layers. Single-key shortcuts (`P`) are off while focus is in a text input (WCAG 2.1.4).

### Focus order
1. Skip link ("Skip to content"), visible on focus
2. Nav: Home → items
3. **Home:** thumbnails in reading order (row by row)
4. **Framed view:** title → scenario brief → node palette → canvas (one tab stop; arrows inside) → Check answer → verdict
5. Framed view is a modal layer (`<dialog>` + `showModal()` or `inert` on the background). Focus moves to the frame title on open, Tab stays inside, and focus returns to the opening thumbnail on close.

### Other rules
- Visible `:focus-visible` ring on every interactive element; never `outline: none` without replacement.
- Focus is never fully hidden under the top nav (`scroll-padding-top`).
- Targets ≥ 44×44px; ≥ 8px gap between adjacent targets.
- Icon-only buttons have `aria-label`; decorative SVGs have `aria-hidden="true"`.
- Canvas has `role="application"` or a labelled group with `aria-roledescription="architecture canvas"`, plus a visually hidden live list of nodes and connections so screen-reader users get the diagram as text.
- Usable at 200% zoom and 320px width without horizontal scroll (canvas may pan internally).

---

## Anti-patterns (do not use)
- Dark mode as default; gradient text, glows, purple "AI" gradients
- Cool or blue-tinted greys. Neutrals are pure greyscale in both themes
- Rounded corners on UI chrome (only canvas nodes and the canvas are rounded)
- Filled or pill highlight for the current nav item. Use bold + orange + sliding underline
- Orange on brown; more than one or two orange elements per view
- Emojis as icons. Use SVG (Lucide for UI, official AWS Architecture Icons for services)
- Color as the only signal for verdict, edge, or node state
- Drag as the only way to place, move, or connect
- Scale-on-hover that shifts layout; animating width/height
- Remounting the nav between home and framed states (focus loss)
- Monospace for anything except code/ARN snippets

## Pre-delivery checklist
- [ ] Tokens come from `tokens.css`; no raw hex in components
- [ ] Contrast table above still holds for every new pair
- [ ] Full flow works keyboard-only: pick scenario → place 3 nodes → connect → verdict → home
- [ ] Focus returns to the opening thumbnail on close; Back button closes frame
- [ ] `prefers-reduced-motion` verified (no loader, no blur, no slide)
- [ ] Both themes checked (`data-theme="dark"` on `<html>`)
- [ ] Verdict announced by screen reader; states have icon + word
- [ ] 375 / 768 / 1024 / 1440 px; 200% zoom; no horizontal page scroll
- [ ] `cursor: pointer` and hover/focus states on all interactive elements
