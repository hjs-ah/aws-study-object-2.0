import json, sys, html
d=sys.argv[1]
t=json.load(open(d+'/tokens.json')); c={k:v['$value'] for k,v in t['color'].items()}
def L(h):
  x=[int(h[i:i+2],16)/255 for i in (1,3,5)]
  x=[v/12.92 if v<=0.03928 else ((v+0.055)/1.055)**2.4 for v in x]
  return 0.2126*x[0]+0.7152*x[1]+0.0722*x[2]
def r(a,b):
  a,b=sorted([L(a),L(b)],reverse=True); return (a+.05)/(b+.05)
def badge(x,ui=False):
  need=3 if ui else 4.5
  cls='aaa' if (not ui and x>=7) else ('aa' if x>=need else 'fail')
  lab={'aaa':'AAA','aa':'AA' if not ui else 'UI 3:1','fail':'FAIL'}[cls]
  return f'<span class="badge badge-{cls}">{lab}</span>'
groups=[('Greyscale',[('background','foreground',0),('card','card-foreground',0),('muted','muted-foreground',0),('border','background',1),('border-strong','background',1),('ring','background',1)]),
('Brown — primary, dominant',[('primary','on-primary',0),('primary-soft','background',0),('secondary','on-secondary',0)]),
('Orange — accent, sparing',[('accent','on-accent',0)]),
('Verdict',[('success','background',0),('warning','card',0),('destructive','card',0)])]
sw=''
for g,items in groups:
  sw+=f'<h3>{g}</h3><ul class="swatches">'
  for k,vs,ui in items:
    x=r(c[k],c[vs])
    if k=='border':
      sw+=f'<li class="swatch"><div class="swatch-chip" style="background:var(--color-{k})" aria-hidden="true"></div><div class="swatch-meta"><p class="swatch-role">{k}</p><p><code>{c[k]}</code></p><p class="swatch-contrast">{x:.2f}:1, decorative dividers only</p></div></li>'
      continue
    sw+=f'<li class="swatch"><div class="swatch-chip" style="background:var(--color-{k})" aria-hidden="true"></div><div class="swatch-meta"><p class="swatch-role">{k}</p><p><code>{c[k]}</code></p><p class="swatch-contrast">vs {vs}: {x:.2f}:1 {badge(x,ui)}</p></div></li>'
  sw+='</ul>'
fails=f'<p class="help">Known failures, do not use: brown on background {r(c["primary"],c["background"]):.2f}:1 (as stroke/text); orange on brown {r(c["accent"],c["primary"]):.2f}:1.</p>'
root='\n'.join(f'      --color-{k}: {v};' for k,v in c.items())
home='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/></svg>'
ic={'pass':'<path d="M20 6 9 17l-5-5"/>','warn':'<path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>','fail':'<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'}
def svg(n): return f'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ic[n]}</svg>'
out=f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="dark">
  <title>AWS Study Object v2 design system preview</title>
  <!-- Generated from tokens.json by build_preview.py; swatches and ratios are computed. -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&amp;display=swap">
  <style>
    :root {{
{root}
      --font-body: "IBM Plex Sans", system-ui, sans-serif;
      --ease: cubic-bezier(0.22, 0.8, 0.24, 1);
    }}
    *, *::before, *::after {{ box-sizing: border-box; }}
    body {{ margin: 0; font-family: var(--font-body); background: var(--color-background); color: var(--color-foreground); line-height: 1.6; }}
    :focus-visible, .is-focus {{ outline: 2px solid var(--color-ring); outline-offset: 3px; }}
    header, main {{ width: min(1100px, calc(100% - 2rem)); margin-inline: auto; }}
    header {{ padding: 3rem 0 2rem; border-bottom: 1px solid var(--color-border); text-align: center; }}
    .eyebrow {{ margin: 0 0 .4rem; text-transform: uppercase; letter-spacing: .08em; font-size: .8rem; font-weight: 600; color: var(--color-primary-soft); }}
    h1 {{ font-size: clamp(2.5rem, 6vw, 4rem); font-weight: 700; letter-spacing: -.02em; line-height: 1.1; margin: 0 0 .5rem; }}
    h2 {{ font-size: 1.5rem; font-weight: 600; margin: 0 0 1rem; }}
    h3 {{ font-size: 1rem; font-weight: 600; margin: 1.25rem 0 .5rem; color: var(--color-muted-foreground); }}
    main {{ padding: 2rem 0 4rem; display: grid; gap: 2rem; }}
    section {{ background: var(--color-card); border: 1px solid var(--color-border); border-radius: 20px; padding: 1.5rem; }}
    .lede {{ color: var(--color-muted-foreground); margin: 0; }}
    .swatches {{ list-style: none; margin: 0; padding: 0; display: grid; gap: .75rem; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); }}
    .swatch {{ display: flex; gap: .75rem; align-items: flex-start; }}
    .swatch-chip {{ width: 3rem; height: 3rem; border-radius: 8px; border: 1px solid var(--color-border-strong); flex-shrink: 0; }}
    .swatch-meta p {{ margin: 0; font-size: .9rem; }}
    .swatch-role {{ font-weight: 600; }}
    .swatch-contrast, .help {{ color: var(--color-muted-foreground); font-size: .875rem; }}
    .badge {{ display: inline-block; margin-inline-start: .35rem; padding: 0 .45rem; border-radius: 999px; font-size: .75rem; font-weight: 700; }}
    .badge-aaa {{ background: var(--color-primary); color: var(--color-on-primary); }}
    .badge-aa {{ background: var(--color-muted); color: var(--color-foreground); }}
    .badge-fail {{ background: var(--color-destructive); color: var(--color-on-destructive); }}
    .ratio {{ display: flex; height: 1.25rem; border-radius: 999px; overflow: hidden; border: 1px solid var(--color-border); margin: .5rem 0; }}
    .ratio span {{ display: block; }}
    .nav {{ display: inline-flex; gap: .25rem; padding: .35rem; border-radius: 999px; background: color-mix(in srgb, var(--color-card) 70%, transparent); border: 1px solid var(--color-border); backdrop-filter: blur(12px); }}
    .nav a {{ display: inline-flex; align-items: center; gap: .4rem; min-height: 44px; min-width: 44px; justify-content: center; padding: 0 1rem; border-radius: 999px; color: var(--color-muted-foreground); text-decoration: none; font-weight: 500; }}
    .nav a:hover {{ background: var(--color-muted); color: var(--color-foreground); }}
    .nav a[aria-current="page"] {{ background: var(--color-primary); color: var(--color-on-primary); font-weight: 600; }}
    .nav .home {{ padding: 0; color: var(--color-primary-soft); }}
    .center {{ display: flex; justify-content: center; padding: 1.5rem 0; }}
    .thumbs {{ display: grid; gap: 1rem; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); }}
    .thumb {{ display: block; text-decoration: none; color: inherit; background: var(--color-background); border: 1px solid var(--color-border); border-radius: 20px; padding: 1rem; transition: transform 250ms var(--ease), border-color 250ms var(--ease); }}
    .thumb:hover, .thumb.is-hover {{ transform: translateY(-2px); border-color: var(--color-primary-soft); }}
    .thumb-art {{ aspect-ratio: 16/10; border-radius: 12px; background: var(--color-muted); margin-bottom: .75rem; display: grid; place-items: center; color: var(--color-primary-soft); font-weight: 600; font-size: .875rem; }}
    .thumb h4 {{ margin: 0; font-size: 1.15rem; }}
    .thumb p {{ margin: .25rem 0 0; color: var(--color-muted-foreground); font-size: .9rem; }}
    .tag {{ display: inline-block; margin-top: .5rem; font-size: .75rem; font-weight: 600; padding: .1rem .5rem; border-radius: 999px; background: var(--color-secondary); color: var(--color-on-secondary); }}
    .btn-row {{ display: flex; flex-wrap: wrap; gap: .75rem; margin: .5rem 0 1rem; }}
    .btn {{ font: inherit; font-weight: 600; min-height: 44px; padding: 10px 22px; border-radius: 8px; border: 1px solid transparent; cursor: pointer; transition: background 150ms var(--ease), transform 150ms var(--ease); }}
    .btn-primary {{ background: var(--color-primary); color: var(--color-on-primary); }}
    .btn-primary:hover, .btn-primary.is-hover {{ background: color-mix(in srgb, var(--color-primary) 85%, white); }}
    .btn-secondary {{ background: var(--color-secondary); color: var(--color-on-secondary); border-color: var(--color-border-strong); }}
    .btn-secondary:hover, .btn-secondary.is-hover {{ background: color-mix(in srgb, var(--color-secondary) 85%, white); }}
    .btn-accent {{ background: var(--color-accent); color: var(--color-on-accent); }}
    .btn-accent:hover, .btn-accent.is-hover {{ background: color-mix(in srgb, var(--color-accent) 88%, white); }}
    .btn-destructive {{ background: var(--color-destructive); color: var(--color-on-destructive); }}
    .btn:disabled {{ opacity: .45; cursor: not-allowed; }}
    .state-label {{ font-size: .8rem; color: var(--color-muted-foreground); margin: 0; }}
    .canvas {{ position: relative; border-radius: 12px; border: 1px solid var(--color-border); min-height: 220px; background: var(--color-background) radial-gradient(var(--color-muted) 1px, transparent 1px) 0 0/20px 20px; display: flex; flex-wrap: wrap; gap: 2.5rem; align-items: center; justify-content: center; padding: 2rem; }}
    .node {{ display: grid; justify-items: center; gap: .35rem; min-width: 120px; padding: .75rem 1rem; background: var(--color-card); border: 1.5px solid var(--color-border-strong); border-radius: 12px; font-size: .875rem; font-weight: 500; }}
    .node .ico {{ width: 32px; height: 32px; border-radius: 8px; border: 1.5px solid var(--color-primary-soft); color: var(--color-primary-soft); display: grid; place-items: center; font-size: .7rem; font-weight: 700; }}
    .node.selected {{ outline: 2px solid var(--color-accent); outline-offset: 2px; }}
    .node.invalid {{ border: 1.5px dashed var(--color-destructive); }}
    .node .state {{ font-size: .75rem; color: var(--color-muted-foreground); }}
    .node.invalid .state {{ color: var(--color-destructive); }}
    .verdicts {{ display: grid; gap: .75rem; }}
    .verdict {{ display: flex; gap: .75rem; align-items: flex-start; padding: .9rem 1rem; border-radius: 12px; background: var(--color-background); border: 1px solid var(--color-border); border-left-width: 4px; }}
    .verdict strong {{ display: inline-flex; gap: .4rem; align-items: center; }}
    .verdict p {{ margin: .15rem 0 0; color: var(--color-muted-foreground); font-size: .95rem; }}
    .v-pass {{ border-left-color: var(--color-success); }} .v-pass strong {{ color: var(--color-success); }}
    .v-warn {{ border-left-color: var(--color-warning); }} .v-warn strong {{ color: var(--color-warning); }}
    .v-fail {{ border-left-color: var(--color-destructive); }} .v-fail strong {{ color: var(--color-destructive); }}
    .type-scale p {{ margin: 0 0 .5rem; max-width: 68ch; }}
    a.link {{ color: var(--color-primary-soft); text-underline-offset: 3px; }}
    .field {{ display: grid; gap: .35rem; max-width: 28rem; }}
    label {{ font-weight: 600; }}
    input {{ font: inherit; padding: 12px 16px; border: 1px solid var(--color-border-strong); border-radius: 8px; background: var(--color-background); color: var(--color-foreground); }}
    input[aria-invalid="true"] {{ border-color: var(--color-destructive); }}
    .error {{ margin: 0; color: var(--color-destructive); font-size: .9rem; font-weight: 600; }}
    @media (prefers-reduced-motion: reduce) {{ *, *::before, *::after {{ transition: none !important; animation: none !important; }} .thumb:hover {{ transform: none; }} }}
  </style>
</head>
<body>
  <header>
    <p class="eyebrow">Design system preview</p>
    <h1>AWS Study Object v2</h1>
    <p class="lede">Greyscale, brown as the brand color, orange as a rare highlight. IBM Plex Sans.</p>
  </header>
  <main>
    <section aria-labelledby="palette-heading">
      <h2 id="palette-heading">Palette</h2>
      <p class="help">Target proportion, roughly 80% greyscale, 15% brown, 5% orange:</p>
      <div class="ratio" aria-hidden="true"><span style="width:80%;background:var(--color-muted)"></span><span style="width:15%;background:var(--color-primary)"></span><span style="width:5%;background:var(--color-accent)"></span></div>
      {sw}
      {fails}
    </section>
    <section aria-labelledby="nav-heading">
      <h2 id="nav-heading">Navigation and thumbnails</h2>
      <div class="center">
        <nav class="nav" aria-label="Sample navigation">
          <a href="#" class="home" aria-label="Home">{home}</a>
          <a href="#" aria-current="page">Scenarios</a>
          <a href="#">The Plan</a>
          <a href="#">About</a>
        </nav>
      </div>
      <div class="thumbs">
        <a href="#" class="thumb"><div class="thumb-art" aria-hidden="true">diagram preview</div><p class="eyebrow">Web app</p><h4>Static site with a form</h4><p>Serve a marketing site and collect sign-ups.</p><span class="tag">Beginner</span></a>
        <a href="#" class="thumb is-hover"><div class="thumb-art" aria-hidden="true">diagram preview</div><p class="eyebrow">API · hover state</p><h4>Serverless REST API</h4><p>CRUD endpoints backed by a managed database.</p><span class="tag">Intermediate</span></a>
        <a href="#" class="thumb"><div class="thumb-art" aria-hidden="true">diagram preview</div><p class="eyebrow">Data</p><h4>Event pipeline</h4><p>Ingest clicks and query them the next day.</p><span class="tag">Advanced</span></a>
      </div>
    </section>
    <section aria-labelledby="buttons-heading">
      <h2 id="buttons-heading">Buttons</h2>
      <p class="help">Brown is the default primary. Orange is for the one key action per view.</p>
      <p class="state-label">Default</p>
      <div class="btn-row"><button class="btn btn-primary" type="button">Primary</button><button class="btn btn-secondary" type="button">Secondary</button><button class="btn btn-accent" type="button">Check answer</button><button class="btn btn-destructive" type="button">Delete node</button></div>
      <p class="state-label">Hover</p>
      <div class="btn-row"><button class="btn btn-primary is-hover" type="button">Primary</button><button class="btn btn-secondary is-hover" type="button">Secondary</button><button class="btn btn-accent is-hover" type="button">Check answer</button></div>
      <p class="state-label">Focus-visible</p>
      <div class="btn-row"><button class="btn btn-primary is-focus" type="button">Primary</button><button class="btn btn-secondary is-focus" type="button">Secondary</button><button class="btn btn-accent is-focus" type="button">Check answer</button></div>
      <p class="state-label">Disabled</p>
      <div class="btn-row"><button class="btn btn-primary" type="button" disabled>Primary</button><button class="btn btn-secondary" type="button" disabled>Secondary</button><button class="btn btn-accent" type="button" disabled>Check answer</button></div>
    </section>
    <section aria-labelledby="canvas-heading">
      <h2 id="canvas-heading">Canvas nodes</h2>
      <div class="canvas" role="group" aria-label="Sample canvas">
        <div class="node"><span class="ico" aria-hidden="true">CF</span>CloudFront<span class="state">default</span></div>
        <div class="node selected"><span class="ico" aria-hidden="true">λ</span>Lambda<span class="state">selected</span></div>
        <div class="node invalid"><span class="ico" aria-hidden="true">EC2</span>EC2<span class="state">⚠ not needed for MVP</span></div>
      </div>
    </section>
    <section aria-labelledby="verdict-heading">
      <h2 id="verdict-heading">Verdict</h2>
      <div class="verdicts">
        <div class="verdict v-pass"><div><strong>{svg('pass')} Pass</strong><p>API Gateway in front of Lambda covers the request path with no servers to manage.</p></div></div>
        <div class="verdict v-warn"><div><strong>{svg('warn')} Works, with issues</strong><p>RDS works, but DynamoDB fits this access pattern at lower MVP cost.</p></div></div>
        <div class="verdict v-fail"><div><strong>{svg('fail')} Fail</strong><p>The S3 bucket is public. Serve it through CloudFront with origin access control.</p></div></div>
      </div>
    </section>
    <section aria-labelledby="type-heading">
      <h2 id="type-heading">Typography</h2>
      <div class="type-scale">
        <p class="eyebrow">Eyebrow · primary-soft</p>
        <p style="font-size:2.5rem;font-weight:700;letter-spacing:-.02em;line-height:1.1">Display · IBM Plex Sans</p>
        <p style="font-size:1.5rem;font-weight:600">Heading · IBM Plex Sans</p>
        <p>Body copy explains the verdict at a readable 16px with 1.6 line height and a 68 character measure. <a class="link" href="#">Links use the tan brown.</a></p>
      </div>
    </section>
    <section aria-labelledby="form-heading">
      <h2 id="form-heading">Form</h2>
      <div class="field"><label for="f1">Scenario name</label><input id="f1" type="text" aria-describedby="f1h"><p id="f1h" class="help">Shown on the thumbnail.</p></div>
      <div class="field" style="margin-top:1rem"><label for="f2">Budget (USD / month)</label><input id="f2" type="text" value="abc" aria-invalid="true" aria-describedby="f2e"><p id="f2e" class="error">Enter a number, for example 25.</p></div>
    </section>
  </main>
</body>
</html>
'''
open(d+'/preview.html','w').write(out)
