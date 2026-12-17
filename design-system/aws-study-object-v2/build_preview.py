"""Regenerate tokens.css and preview.html from tokens.json.

Usage: python3 build_preview.py <this-folder>
Contrast ratios in the preview are computed, never typed.
"""
import json
import sys

d = sys.argv[1]
t = json.load(open(f'{d}/tokens.json'))
light = {k: v['$value'] for k, v in t['color'].items()}
dark = {k: v['$value'] for k, v in t['color-dark'].items()}
fonts = {k: v['$value'] for k, v in t['font'].items()}
radius = {k: v['$value'] for k, v in t['radius'].items()}


def lum(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    c = [x / 12.92 if x <= 0.03928 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


def ratio(a, b):
    a, b = sorted([lum(a), lum(b)], reverse=True)
    return (a + 0.05) / (b + 0.05)


# --- tokens.css ------------------------------------------------------------
def block(sel, colors, extra=()):
    lines = [f'{sel} {{'] + [f'  --color-{k}: {v};' for k, v in colors.items()] + list(extra) + ['}']
    return '\n'.join(lines)


root_extra = [f'  --font-{k}: {v};' for k, v in fonts.items()] + [f'  --radius-{k}: {v};' for k, v in radius.items()]
css = '\n\n'.join([
    '/* Generated from tokens.json by build_preview.py. Do not edit by hand. */',
    block(':root', light, ['  color-scheme: light;'] + root_extra),
    block('[data-theme="dark"]', dark, ['  color-scheme: dark;']),
]) + '\n'
open(f'{d}/tokens.css', 'w').write(css)

# --- preview.html ----------------------------------------------------------
# (token, compared against, is a UI boundary needing only 3:1)
GROUPS = [
    ('Greyscale', [('background', 'foreground', 0), ('card', 'card-foreground', 0), ('muted', 'muted-foreground', 0),
                   ('border', 'background', None), ('border-strong', 'background', 1), ('ring', 'background', 1)]),
    ('Brown — primary, dominant', [('primary', 'on-primary', 0), ('primary-soft', 'background', 0), ('secondary', 'on-secondary', 0)]),
    ('Orange — accent, sparing', [('accent', 'background', 0), ('accent', 'on-accent', 0)]),
    ('Verdict', [('success', 'background', 0), ('warning', 'card', 0), ('destructive', 'card', 0)]),
]


def badge(x, ui):
    if ui is None:
        return 'decorative only'
    need = 3 if ui else 4.5
    if x < need:
        return f'{x:.2f}:1 <span class="badge badge-fail">FAIL</span>'
    lab = 'UI 3:1' if ui else ('AAA' if x >= 7 else 'AA')
    return f'{x:.2f}:1 <span class="badge">{lab}</span>'


def swatches(colors, theme):
    out = ''
    for g, items in GROUPS:
        out += f'<h4>{g}</h4><ul class="swatches">'
        for k, vs, ui in items:
            x = ratio(colors[k], colors[vs])
            out += (f'<li class="swatch"><span class="chip-sw" style="background:{colors[k]}" aria-hidden="true"></span>'
                    f'<span><strong>{k}</strong> <code>{colors[k]}</code><br>'
                    f'<span class="help">vs {vs}: {badge(x, ui)}</span></span></li>')
        out += '</ul>'
    return f'<div class="theme-swatches" data-for="{theme}">{out}</div>'


fails = []
for name, c in (('light', light), ('dark', dark)):
    fails.append(f'{name}: orange on brown {ratio(c["accent"], c["primary"]):.2f}:1')
fails.append(f'dark: brown as text/stroke on background {ratio(dark["primary"], dark["background"]):.2f}:1')

HOME = ('<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5Z" '
        'stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>')
IC = {'pass': '<path d="M20 6 9 17l-5-5"/>',
      'warn': '<path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
      'fail': '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'}


def icon(n):
    return (f'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" '
            f'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{IC[n]}</svg>')


letters = ''.join(f'<span style="--i:{i}">{ch if ch != " " else "&nbsp;"}</span>' for i, ch in enumerate('AWS STUDY'))

html = f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>AWS Study Object v2 design system preview</title>
  <!-- Generated from tokens.json by build_preview.py. Do not edit by hand. -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&amp;display=swap">
  <style>
{css}
    :root {{ --ease: cubic-bezier(0.22, 0.8, 0.24, 1); }}
    *, *::before, *::after {{ box-sizing: border-box; }}
    body {{ margin: 0; font-family: var(--font-body); background: var(--color-background); color: var(--color-foreground); line-height: 1.6; }}
    :focus-visible, .is-focus {{ outline: 2px solid var(--color-ring); outline-offset: 3px; }}
    header, main {{ width: min(1100px, calc(100% - 2rem)); margin-inline: auto; }}
    header {{ padding: 3rem 0 2rem; border-bottom: 1px solid var(--color-border); text-align: center; }}
    .eyebrow {{ margin: 0 0 .4rem; text-transform: uppercase; letter-spacing: .12em; font-size: .78rem; font-weight: 600; color: var(--color-primary-soft); }}
    h1 {{ font-size: clamp(2.5rem, 6vw, 4rem); font-weight: 800; letter-spacing: -.03em; line-height: 1.05; margin: 0 0 .5rem; }}
    h2 {{ font-size: 1.5rem; font-weight: 700; letter-spacing: -.01em; margin: 0 0 1rem; }}
    h4 {{ font-size: .9rem; font-weight: 600; margin: 1.25rem 0 .5rem; color: var(--color-muted-foreground); }}
    main {{ padding: 2rem 0 4rem; display: grid; gap: 2rem; }}
    section {{ background: var(--color-card); border: 1px solid var(--color-border); border-radius: var(--radius-ui); padding: 1.5rem; }}
    .help {{ color: var(--color-muted-foreground); font-size: .875rem; }}
    .btn {{ font: inherit; font-weight: 600; min-height: 44px; padding: 10px 22px; border-radius: var(--radius-ui); border: 1px solid transparent; cursor: pointer; transition: background 150ms var(--ease); }}
    .btn-primary {{ background: var(--color-primary); color: var(--color-on-primary); }}
    .btn-primary:hover, .btn-primary.is-hover {{ background: color-mix(in srgb, var(--color-primary) 85%, white); }}
    .btn-secondary {{ background: var(--color-secondary); color: var(--color-on-secondary); border-color: var(--color-border-strong); }}
    .btn-accent {{ background: var(--color-accent); color: var(--color-on-accent); }}
    .btn-destructive {{ background: var(--color-destructive); color: var(--color-on-destructive); }}
    .btn:disabled {{ opacity: .45; cursor: not-allowed; }}
    .btn-row {{ display: flex; flex-wrap: wrap; gap: .75rem; margin: .5rem 0 1rem; }}
    .state-label {{ font-size: .8rem; color: var(--color-muted-foreground); margin: 0; }}
    .toggle {{ margin-top: 1rem; }}
    .swatches {{ list-style: none; margin: 0; padding: 0; display: grid; gap: .75rem; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); }}
    .swatch {{ display: flex; gap: .75rem; align-items: flex-start; font-size: .9rem; }}
    .chip-sw {{ width: 3rem; height: 3rem; border: 1px solid var(--color-border-strong); flex-shrink: 0; }}
    .badge {{ display: inline-block; padding: 0 .4rem; font-size: .72rem; font-weight: 700; background: var(--color-primary); color: var(--color-on-primary); }}
    .badge-fail {{ background: var(--color-destructive); color: var(--color-on-destructive); }}
    .theme-swatches {{ display: none; }}
    :root:not([data-theme="dark"]) .theme-swatches[data-for="light"], [data-theme="dark"] .theme-swatches[data-for="dark"] {{ display: block; }}
    .ratio {{ display: flex; height: 1rem; overflow: hidden; border: 1px solid var(--color-border); margin: .5rem 0; }}
    /* Loader */
    .loader {{ display: grid; place-items: center; min-height: 180px; background: var(--color-background); border: 1px solid var(--color-border); }}
    .loader__word {{ font-weight: 800; font-size: clamp(2rem, 6vw, 3.5rem); letter-spacing: .2em; text-transform: uppercase; color: var(--color-foreground); }}
    .loader__word span {{ display: inline-block; animation: letterIn .7s var(--ease) both; animation-delay: calc(var(--i) * 60ms); }}
    .loader__bar {{ width: 120px; height: 2px; margin: 1rem auto 0; background: var(--color-border); overflow: hidden; }}
    .loader__bar::after {{ content: ""; display: block; height: 100%; background: var(--color-accent); transform-origin: left; animation: barFill 1.2s var(--ease) both; }}
    @keyframes letterIn {{ from {{ opacity: 0; filter: blur(10px); transform: translateY(12px); }} to {{ opacity: 1; filter: none; transform: none; }} }}
    @keyframes barFill {{ from {{ transform: scaleX(0); }} to {{ transform: scaleX(1); }} }}
    /* Nav with sliding underline */
    .nav {{ position: relative; display: inline-flex; gap: 4px; padding: 4px; border: 1px solid var(--color-border); background: color-mix(in srgb, var(--color-card) 75%, transparent); border-radius: var(--radius-ui); }}
    .nav button {{ font: inherit; border: 0; background: none; min-height: 44px; min-width: 44px; padding: 0 14px; color: var(--color-muted-foreground); display: inline-flex; align-items: center; gap: 8px; cursor: pointer; border-radius: var(--radius-ui); }}
    .nav button:hover {{ color: var(--color-foreground); }}
    .nav [aria-current="page"] {{ color: var(--color-accent); font-weight: 700; }}
    .nav__underline {{ position: absolute; left: 0; bottom: 4px; width: 1px; height: 2px; background: var(--color-accent); transform-origin: left; transition: transform 350ms var(--ease); }}
    .center {{ display: flex; justify-content: center; padding: 1rem 0; }}
    /* Thumbs */
    .thumbs {{ display: grid; gap: 1rem; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); }}
    .thumb {{ display: block; text-decoration: none; color: inherit; background: var(--color-card); border: 1px solid var(--color-border); border-radius: var(--radius-ui); padding: 14px; transition: transform 250ms var(--ease), border-color 250ms var(--ease); }}
    .thumb:hover, .thumb.is-hover {{ transform: translateY(-3px); border-color: var(--color-primary); }}
    .thumb-art {{ aspect-ratio: 16/10; background: var(--color-muted); margin-bottom: .75rem; display: grid; place-items: center; color: var(--color-muted-foreground); font-weight: 800; font-size: 2.5rem; }}
    .thumb strong {{ display: block; }}
    .tag {{ display: inline-block; margin-top: .5rem; font-size: .75rem; font-weight: 600; padding: .1rem .5rem; background: var(--color-secondary); color: var(--color-on-secondary); }}
    /* Canvas: nodes keep rounded corners */
    .canvas {{ border-radius: var(--radius-node); border: 1px solid var(--color-border); min-height: 200px; background: var(--color-background) radial-gradient(var(--color-border-strong) 1px, transparent 1px) 0 0/20px 20px; display: flex; flex-wrap: wrap; gap: 2.5rem; align-items: center; justify-content: center; padding: 2rem; }}
    .node {{ display: grid; justify-items: center; gap: .35rem; min-width: 120px; padding: .75rem 1rem; background: var(--color-card); border: 1.5px solid var(--color-border-strong); border-radius: var(--radius-node); font-size: .875rem; font-weight: 500; }}
    .node .ico {{ width: 32px; height: 32px; border-radius: 8px; border: 1.5px solid var(--color-primary-soft); color: var(--color-primary-soft); display: grid; place-items: center; font-size: .7rem; font-weight: 700; }}
    .node.selected {{ outline: 2px solid var(--color-accent); outline-offset: 2px; }}
    .node.invalid {{ border: 1.5px dashed var(--color-destructive); }}
    .node .state {{ font-size: .75rem; color: var(--color-muted-foreground); }}
    .node.invalid .state {{ color: var(--color-destructive); }}
    /* Verdict */
    .verdicts {{ display: grid; gap: .75rem; }}
    .verdict {{ padding: .9rem 1rem; background: var(--color-background); border: 1px solid var(--color-border); border-left-width: 4px; }}
    .verdict strong {{ display: inline-flex; gap: .4rem; align-items: center; }}
    .verdict p {{ margin: .15rem 0 0; color: var(--color-muted-foreground); }}
    .v-pass {{ border-left-color: var(--color-success); }} .v-pass strong {{ color: var(--color-success); }}
    .v-warn {{ border-left-color: var(--color-warning); }} .v-warn strong {{ color: var(--color-warning); }}
    .v-fail {{ border-left-color: var(--color-destructive); }} .v-fail strong {{ color: var(--color-destructive); }}
    a.link {{ color: var(--color-primary-soft); text-underline-offset: 3px; }}
    @media (prefers-reduced-motion: reduce) {{ *, *::before, *::after {{ animation: none !important; transition: none !important; }} }}
  </style>
</head>
<body>
  <header>
    <p class="eyebrow">Design system preview</p>
    <h1>AWS Study Object v2</h1>
    <p class="help">Inter. Square UI. Greyscale, brown as the brand color, orange as a rare highlight.</p>
    <button class="btn btn-secondary toggle" type="button" id="theme" aria-pressed="false">Show dark theme</button>
  </header>
  <main>
    <section aria-labelledby="palette-heading">
      <h2 id="palette-heading">Palette</h2>
      <p class="help">Target proportion, roughly 80% greyscale, 15% brown, 5% orange:</p>
      <div class="ratio" aria-hidden="true"><span style="width:80%;background:var(--color-muted)"></span><span style="width:15%;background:var(--color-primary)"></span><span style="width:5%;background:var(--color-accent)"></span></div>
      {swatches(light, "light")}
      {swatches(dark, "dark")}
      <p class="help">Known failures, do not use: {"; ".join(fails)}.</p>
    </section>
    <section aria-labelledby="loader-heading">
      <h2 id="loader-heading">Loader</h2>
      <p class="help">Plays once on first load, before the version thumbnails appear. Skipped under reduced motion.</p>
      <div class="loader"><div><div class="loader__word" aria-hidden="true">{letters}</div><div class="loader__bar" aria-hidden="true"></div></div></div>
      <p><button class="btn btn-secondary" type="button" id="replay">Replay</button></p>
    </section>
    <section aria-labelledby="nav-heading">
      <h2 id="nav-heading">Navigation and thumbnails</h2>
      <p class="help">The active item is bold and orange; the underline slides to it. Click to try.</p>
      <div class="center">
        <nav class="nav" aria-label="Sample navigation" id="nav">
          <button type="button" aria-label="Home">{HOME}</button>
          <button type="button" aria-current="page"><b>v1</b> Fully prompted</button>
          <button type="button"><b>v2</b> Skills-built</button>
          <button type="button"><b>v3</b> SCORM and evaluation</button>
          <span class="nav__underline" aria-hidden="true"></span>
        </nav>
      </div>
      <div class="thumbs">
        <a href="#" class="thumb"><div class="thumb-art" aria-hidden="true">v1</div><strong>v1 · Fully prompted</strong><span class="help">What prompting alone produced.</span><br><span class="tag">Live</span></a>
        <a href="#" class="thumb is-hover"><div class="thumb-art" aria-hidden="true">v2</div><strong>v2 · Skills-built (hover)</strong><span class="help">Pick a scenario, place the nodes, get a verdict.</span><br><span class="tag">In progress</span></a>
        <a href="#" class="thumb"><div class="thumb-art" aria-hidden="true">v3</div><strong>v3 · SCORM and evaluation</strong><span class="help">A standards-compliant, accessible module.</span><br><span class="tag">Planned</span></a>
      </div>
    </section>
    <section aria-labelledby="buttons-heading">
      <h2 id="buttons-heading">Buttons</h2>
      <p class="help">Brown is the default primary. Orange is for the one key action per view.</p>
      <p class="state-label">Default</p>
      <div class="btn-row"><button class="btn btn-primary" type="button">Primary</button><button class="btn btn-secondary" type="button">Secondary</button><button class="btn btn-accent" type="button">Check answer</button><button class="btn btn-destructive" type="button">Delete node</button></div>
      <p class="state-label">Hover / focus-visible / disabled</p>
      <div class="btn-row"><button class="btn btn-primary is-hover" type="button">Hover</button><button class="btn btn-primary is-focus" type="button">Focus</button><button class="btn btn-primary" type="button" disabled>Disabled</button></div>
    </section>
    <section aria-labelledby="canvas-heading">
      <h2 id="canvas-heading">Canvas nodes (rounded by exception)</h2>
      <div class="canvas" role="group" aria-label="Sample canvas">
        <div class="node"><span class="ico" aria-hidden="true">CF</span>CloudFront<span class="state">default</span></div>
        <div class="node selected"><span class="ico" aria-hidden="true">λ</span>Lambda<span class="state">selected</span></div>
        <div class="node invalid"><span class="ico" aria-hidden="true">EC2</span>EC2<span class="state">⚠ not needed for MVP</span></div>
      </div>
    </section>
    <section aria-labelledby="verdict-heading">
      <h2 id="verdict-heading">Verdict</h2>
      <div class="verdicts">
        <div class="verdict v-pass"><strong>{icon("pass")} Pass</strong><p>API Gateway in front of Lambda covers the request path with no servers to manage.</p></div>
        <div class="verdict v-warn"><strong>{icon("warn")} Works, with issues</strong><p>RDS works, but DynamoDB fits this access pattern at lower MVP cost.</p></div>
        <div class="verdict v-fail"><strong>{icon("fail")} Fail</strong><p>The S3 bucket is public. Serve it through CloudFront with origin access control.</p></div>
      </div>
    </section>
    <section aria-labelledby="type-heading">
      <h2 id="type-heading">Typography</h2>
      <p class="eyebrow">Eyebrow · primary-soft</p>
      <p style="font-size:2.5rem;font-weight:800;letter-spacing:-.03em;line-height:1.1;margin:0">Display · Inter 800</p>
      <p style="font-size:1.5rem;font-weight:700;margin:.5rem 0">Heading · Inter 700</p>
      <p style="max-width:68ch">Body copy in Inter 400 at 16px with 1.6 line height and a 68 character measure. <a class="link" href="#">Links use primary-soft.</a></p>
    </section>
  </main>
  <script>
    const nav = document.getElementById('nav'), bar = nav.querySelector('.nav__underline');
    const place = () => {{
      const a = nav.querySelector('[aria-current="page"]');
      bar.style.transform = `translateX(${{a.offsetLeft + 12}}px) scaleX(${{a.offsetWidth - 24}})`;
    }};
    nav.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {{
      nav.querySelectorAll('button').forEach(x => x.removeAttribute('aria-current'));
      b.setAttribute('aria-current', 'page'); place();
    }}));
    addEventListener('resize', place); document.fonts.ready.then(place); place();
    document.getElementById('theme').addEventListener('click', e => {{
      const dark = document.documentElement.dataset.theme !== 'dark';
      if (dark) document.documentElement.dataset.theme = 'dark'; else delete document.documentElement.dataset.theme;
      e.target.setAttribute('aria-pressed', dark); e.target.textContent = dark ? 'Show light theme' : 'Show dark theme';
    }});
    document.getElementById('replay').addEventListener('click', () => {{
      const w = document.querySelector('.loader__word'), b = document.querySelector('.loader__bar');
      [w, b].forEach(n => {{ const c = n.cloneNode(true); n.replaceWith(c); }});
    }});
  </script>
</body>
</html>
'''
open(f'{d}/preview.html', 'w').write(html)
print('wrote tokens.css and preview.html')
for name, c in (('light', light), ('dark', dark)):
    for g, items in GROUPS:
        for k, vs, ui in items:
            if ui is None:
                continue
            x = ratio(c[k], c[vs])
            if x < (3 if ui else 4.5):
                print(f'FAIL {name}: {k} vs {vs} {x:.2f}')
