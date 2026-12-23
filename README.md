# AWS Study, three ways

One AWS certification study tool, built three times. Each version shows a different way of working with AI, and a different level of learning design.

**[Open the live site](https://aws-study-object-20.vercel.app)** · [v2](https://aws-study-object-20.vercel.app/v2/) · [v3](https://aws-study-object-20.vercel.app/v3/) · [v1 code](https://github.com/hjs-ah/aws-study-object)

| Version | How it was made | What the learner does |
|---|---|---|
| **v1, fully prompted** | Prompts alone | Studies concept maps, scenario questions, architecture traps and labs |
| **v2, skills-built** | Claude front-end skills and a design system | Drags AWS services onto a canvas, connects them and gets a reason for every choice |
| **v3, SCORM 1.2** | v2's design, packaged for an LMS | Takes one case from a before check to a scored final check and a survey |

## Find your way around

| Path | What is there |
|---|---|
| `src/` | The landing page that frames the three versions |
| `src/v2/` | v2. Start with `App.jsx`, `Board.jsx` (the canvas) and `grade.js` (the rules behind each verdict) |
| `src/v2/data/` | Cases, questions, flash cards, traps and labs |
| `src/v3/` | v3. `scorm.js` talks to the LMS and `content.js` holds the checks and survey |
| `scorm/`, `scripts/` | The SCORM manifest and the packager |
| `design-system/` | Design tokens and guidance for the landing page |
| `FILLER-REGISTER.md` | Draft content still to be reviewed |

## Run it

```bash
npm install
npm run dev      # landing page, v2 at /v2/
npm run build    # builds everything and writes dist/downloads/aws-study-v3-scorm12.zip
```

## v3 in an LMS

- **Standard:** SCORM 1.2
- **Passing score:** 80%
- **Reports:** status, score, time, every answer, survey ratings and the resume point
- **Tested:** against a mock LMS that enforces the SCORM 1.2 names and limits. A run in SCORM Cloud is the next step.

Built by [Antone Holmes](https://github.com/hjs-ah).
