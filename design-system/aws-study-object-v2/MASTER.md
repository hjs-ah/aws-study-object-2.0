# Design System Master File — AWS Study Object v2

> **LOGIC:** When building a specific page, first check `design-system/aws-study-object-v2/pages/[page-name].md`.
> If that file exists, its rules **override** this Master file. If not, follow the rules below.

**Product:** Interactive AWS architecture practice tool. User picks an MVP scenario → places service nodes on a canvas → gets a verdict with explanations.
**Generated:** 2026-12-17 by ui-ux-pro-max (`"developer education presentation dark" --design-system --variance 3 --motion 5`), then edited by hand. Edits are listed under *Deviations from generator*.
**Stack:** React 18 + Vite, plain CSS (`src/styles.css`). No GSAP, no Tailwind.
**Token files:** `tokens.json` (W3C DTCG, source of truth) and `tokens.css` (`:root` mirror). **Preview:** `preview.html`, rebuilt with `python3 design-system/aws-study-object-v2/build_preview.py design-system/aws-study-object-v2` after any token change.
**Style:** Minimalism & Swiss Style, dark. Centered, spacious, greyscale with brown as the brand color and orange as a rare highlight, strong type hierarchy.

---

## Deviations from generator (and why)

| Generator said | Master says | Why |
|---|---|---|
| Heading font JetBrains Mono | IBM Plex Sans everywhere | Requirement: sans-serif type |
| Slate-blue neutrals, green CTA | Greyscale neutrals, **brown primary (dominant)**, **orange accent (sparing)** | Owner direction (2026-12-17). Green stays only as verdict "pass" |
| Destructive `#EF4444` on black | `#F87171` on `#141414` | Readable as *text* on dark surfaces, not only as a fill |
| Warning amber | Warning yellow `#FACC15` | Amber sat too close to the orange accent |
| One border for everything | `--color-border` (decorative) + `--color-border-strong` `#737373` for interactive edges | Control boundaries need 3:1 (WCAG 1.4.11) |
| — | Add `--color-primary-soft` `#C9A27E` (tan) | Brown fill is 2.47:1 on bg, so brown *lines, icons and text* use the tan tint instead |
| GSAP stagger, `back.out` | CSS keyframes (see Motion) | GSAP not installed; overshoot reads sloppy on a diagram tool |
| "FAQ/Documentation Landing" pattern | Home → Framed View → Verdict flow (below) | Generator pattern didn't fit an interactive tool |
| White modal, light input border | Dark surfaces (below) | Generator specs were light-mode leftovers |

---

## Color

| Role | Hex | Variable | Use |
|---|---|---|---|
**Greyscale neutrals**

| Role | Hex | Variable | Use |
|---|---|---|---|
| Background | `#141414` | `--color-background` | Page / stage |
| Foreground | `#F5F5F5` | `--color-foreground` | Body text (16.9:1) |
| Card | `#1F1F1F` | `--color-card` | Thumbnails, panels, framed view |
| Muted | `#2B2B2B` | `--color-muted` | Hover fills, canvas grid |
| Muted Foreground | `#A3A3A3` | `--color-muted-foreground` | Secondary text (6.5:1 on card) |
| Border | `#3A3A3A` | `--color-border` | Decorative dividers only |
| Border Strong | `#737373` | `--color-border-strong` | Inputs, canvas node outlines, any control edge (3.9:1) |
| Ring | `#FFFFFF` | `--color-ring` | Focus ring (18.4:1) |

**Brown (primary, the dominant brand color)**

| Role | Hex | Variable | Use |
|---|---|---|---|
| Primary | `#6F4E37` | `--color-primary` | Nav pill, current nav item, primary buttons, Home icon fill, verdict panel header |
| On Primary | `#FFFFFF` | `--color-on-primary` | Text on brown (7.4:1) |
| Primary Soft | `#C9A27E` | `--color-primary-soft` | Brown *strokes, icons and text* on dark: eyebrows, links, thumbnail hover border, node icons (7.9:1 on bg) |
| Secondary | `#3E2C20` | `--color-secondary` | Secondary buttons, palette panel, framed-view toolbar |
| On Secondary | `#F5F5F5` | `--color-on-secondary` | Text on dark brown (12.2:1) |

**Orange (accent, sparing)**

| Role | Hex | Variable | Use |
|---|---|---|---|
| Accent | `#F08A24` | `--color-accent` | The one key action per screen ("Check answer", "Start"), selected node outline, present-mode step counter (7.3:1 on bg) |
| On Accent | `#141414` | `--color-on-accent` | Text on orange (7.3:1) |

**Verdict / status** (meaning only, never decoration)

| Role | Hex | Variable | Use |
|---|---|---|---|
| Success | `#22C55E` | `--color-success` | Verdict "pass", correct edge (8.1:1) |
| Warning | `#FACC15` | `--color-warning` | Verdict "works, with issues" (10.8:1 on card) |
| Destructive | `#F87171` | `--color-destructive` | Verdict "fail", invalid connection, delete (6.0:1 on card) |

**Proportion:** roughly 80% greyscale, 15% brown, 5% orange. If orange appears more than once or twice in a view, demote the extras to brown.
**Do not put orange on brown** (2.97:1). Put orange on the greyscale surfaces.
**Rule:** color never carries meaning alone. Every verdict state also has an icon and a word (see Verdict).

## Typography

- **Family:** IBM Plex Sans (400/500/600/700), fallback `system-ui, sans-serif`. Use `font-variant-numeric: tabular-nums` for scores and costs.
- **Import:** `https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&display=swap`
- **Scale (presentation-first):**

| Token | Size | Weight | Use |
|---|---|---|---|
| `--text-display` | `clamp(2.5rem, 6vw, 4rem)` | 700, -0.02em | Home title, verdict headline |
| `--text-h1` | `clamp(1.75rem, 3.5vw, 2.5rem)` | 600 | Framed view title |
| `--text-h2` | `1.5rem` | 600 | Panel titles |
| `--text-body` | `1rem` (16px min) | 400, line-height 1.6 | Explanations |
| `--text-small` | `0.875rem` | 500 | Labels, node names, meta |
| `--text-eyebrow` | `0.8rem` | 600, +0.08em, uppercase | Scenario category above titles |

- Explanation text max width `68ch`.

## Spacing, radius, shadow

| Token | Value |
|---|---|
| `--space-xs/sm/md/lg/xl/2xl/3xl` | 4 / 8 / 16 / 24 / 32 / 48 / 64 px |
| `--radius-sm` / `--radius-md` / `--radius-lg` / `--radius-pill` | 8 / 12 / 20 / 999 px |
| `--shadow-frame` | `0 24px 64px rgba(0,0,0,0.45)` (framed view only) |
| `--shadow-md` | `0 4px 12px rgba(0,0,0,0.3)` |

Dark UI separates by surface step (`background` → `card` → `muted`) and border, not by shadow. Use shadow only on the framed view.

## Motion

Matches the v1 scaffold so v2 feels continuous.

| Token | Value | Use |
|---|---|---|
| `--ease` | `cubic-bezier(0.22, 0.8, 0.24, 1)` | All UI motion |
| `--dur-fast` | `150ms` | Hover, press, focus |
| `--dur-base` | `250ms` | Panels, node place/remove |
| `--dur-stage` | `700ms` | Nav center→top, thumbnail→frame |
| `--dur-enter` | `900ms` | First-load blur-in |

- **Blur-in:** `opacity 0→1`, `filter: blur(14px)→0`, `translateY(8px)→0`. Stagger children 60ms. On first load only.
- **Exit is faster than enter:** closing a frame uses ~60% of `--dur-stage`.
- Animate only `transform`, `opacity`, `filter`. Never `width`/`height`/`top`.
- **Reduced motion:** under `prefers-reduced-motion: reduce`, drop blur and translate, keep a ≤150ms opacity fade, and make the nav move instantly.

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 1ms !important; animation-iteration-count: 1 !important; transition-duration: 1ms !important; }
}
```

---

## Required patterns

### 1. Centered navigation (blur-in) → top bar
- **Home state:** a pill nav centered horizontally and vertically above the thumbnails. `background: color-mix(in srgb, var(--color-primary) 70%, transparent)`, `backdrop-filter: blur(12px)`, 1px `--color-border`, `--radius-pill`. Blurs in with `--dur-enter`, 250ms after the title.
- **Framed state:** the same element slides to the top center (`transform`, `--dur-stage`). Do not unmount and remount it, so focus and screen-reader context are kept.
- Items: **Home icon** first, then scenarios or sections. Current item gets `aria-current="page"`, `--color-primary` (brown) fill and `--color-on-primary` text, plus weight 600 (not color alone).
- `<nav aria-label="Primary">`. Provide `scroll-padding-top` equal to the nav height in framed state so focused content is never hidden under it.

### 2. Home icon
- SVG (Lucide `house`, 20px, `stroke-width: 1.75`), `aria-hidden="true"`, inside a `<button>` or `<a>` with `aria-label="Home"`. Hit area 44×44px minimum.
- Visible in every state. Its action is the same as `Escape` in a framed view.

### 3. Thumbnails → framed view
- **Thumbnail:** `--color-card`, `--radius-lg`, 16:10 preview of the scenario's reference diagram, title (`--text-h2`), one-line goal, difficulty badge (text, not color only). Whole card is one `<a>`/`<button>`. Hover lifts with `translateY(-2px)` and a `--color-primary-soft` border; eyebrow/category text in `--color-primary-soft`. No scale, so nothing shifts layout.
- **Open:** the thumbnail expands into a framed view (FLIP: measure the thumbnail rect and animate `transform` to the frame rect). Frame is `--color-card`, `--radius-lg`, `--shadow-frame`, inset `--space-xl` from the viewport (`--space-md` under 768px), with the stage dimmed behind it.
- Each framed view has a URL (`#/scenario/<id>`). Back button and deep links must work.
- **Close:** Home icon, `Escape`, or browser Back. Focus returns to the thumbnail that opened it.

### 4. Presentation feel
- One idea per screen: a framed view shows a scenario, the canvas, or the verdict, never all three crammed together.
- Large display type, generous `--space-3xl` margins, brown as the recurring brand color, orange only for the single key action, no decorative gradients or glows.
- **Present mode** (`P` key or a button): hides the palette and chrome, scales the canvas to fit, and steps through verdict explanations with ←/→ like slides. Show a visible "1 / 5" step counter.

### 5. Canvas (node placement)
- Nodes: `--color-card` fill, 1.5px `--color-border-strong` outline, AWS service icon + text label (always show the label). Selected: 2px `--color-accent` (orange) outline. Node service icons in `--color-primary-soft`. Invalid: `--color-destructive` dashed outline plus a ⚠ SVG icon.
- Edges: 1.5px `--color-muted-foreground`; correct after verdict = `--color-success` solid; wrong = `--color-destructive` dashed (pattern differs, not only color).
- Background grid dots in `--color-muted`.
- **Every drag has a non-drag alternative (WCAG 2.5.7):** select a palette item then press Enter/click on the canvas to place it; arrow keys move a selected node (Shift = 10× step); "Connect to…" menu on a node creates edges; Delete/Backspace removes.

### 6. Verdict
- Headline in `--text-display` with icon and word: **Pass** (success, check icon), **Works, with issues** (warning, alert icon), **Fail** (destructive, x icon).
- Below it, a list of explanations. Each item says what was right or wrong, why (the AWS reasoning), and which node(s) it refers to. Selecting an item highlights those nodes on the canvas.
- Announce the verdict via an `aria-live="polite"` region; move focus to the verdict heading (`tabindex="-1"`).

---

## Component specs

```css
.btn-primary   { background: var(--color-primary); color: var(--color-on-primary); padding: 12px 24px; min-height: 44px; border-radius: var(--radius-sm); font-weight: 600; transition: background var(--dur-fast) var(--ease), transform var(--dur-fast) var(--ease); cursor: pointer; }
.btn-primary:hover  { background: color-mix(in srgb, var(--color-primary) 85%, white); }
.btn-primary:active { transform: translateY(1px); }
.btn-secondary { background: var(--color-secondary); color: var(--color-on-secondary); border: 1px solid var(--color-border-strong); /* same box as primary */ }
.btn-accent    { background: var(--color-accent); color: var(--color-on-accent); /* same box as primary; max one per view */ }
.link          { color: var(--color-primary-soft); text-decoration: underline; text-underline-offset: 3px; }

.card  { background: var(--color-card); color: var(--color-card-foreground); border: 1px solid var(--color-border); border-radius: var(--radius-lg); padding: var(--space-lg); }

.input { background: var(--color-background); color: var(--color-foreground); border: 1px solid var(--color-border-strong); border-radius: var(--radius-sm); padding: 12px 16px; font-size: 16px; }

.frame-backdrop { background: rgba(20, 20, 20, 0.7); backdrop-filter: blur(6px); }
.frame { background: var(--color-card); border-radius: var(--radius-lg); box-shadow: var(--shadow-frame); }

:focus-visible { outline: 2px solid var(--color-ring); outline-offset: 3px; border-radius: inherit; }
```

---

## Accessibility baseline (WCAG 2.2 AA, release-blocking)

### Contrast (measured)
| Pair | Ratio | Need |
|---|---|---|
| Foreground / Background | 16.9:1 | 4.5 |
| Muted fg / Card | 6.5:1 | 4.5 |
| Muted fg / Muted | 5.6:1 | 4.5 |
| On-primary / Primary (brown) | 7.4:1 | 4.5 |
| Primary-soft (tan) / Background | 7.9:1 | 4.5 |
| Primary-soft (tan) / Card | 7.0:1 | 4.5 |
| On-secondary / Secondary | 12.2:1 | 4.5 |
| Accent (orange) / Background | 7.3:1 | 4.5 |
| On-accent / Accent | 7.3:1 | 4.5 |
| Success / Background | 8.1:1 | 4.5 |
| Warning / Card | 10.8:1 | 4.5 |
| Destructive / Card | 6.0:1 | 4.5 |
| On-destructive / Destructive | 6.7:1 | 4.5 |
| Border-strong / Background | 3.9:1 | 3 (UI) |
| Border-strong / Card | 3.5:1 | 3 (UI) |
| Focus ring / Background | 18.4:1 | 3 (UI) |
| Focus ring / Primary | 7.4:1 | 3 (UI) |

**Known failures (do not use):** brown `#6F4E37` as a stroke or text on bg (2.47:1); orange on brown (2.97:1). Brown fills are fine because their label carries the contrast.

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
- Light mode as default; gradient text, glows, purple "AI" gradients
- Cool or blue-tinted greys. Neutrals are pure greyscale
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
- [ ] `prefers-reduced-motion` verified (no blur, no slide)
- [ ] Verdict announced by screen reader; states have icon + word
- [ ] 375 / 768 / 1024 / 1440 px; 200% zoom; no horizontal page scroll
- [ ] `cursor: pointer` and hover/focus states on all interactive elements
