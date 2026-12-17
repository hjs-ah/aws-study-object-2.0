# AWS Study 2.0

Landing page that presents one learning object in three versions:

- v1: fully prompted, live at https://aws-study-object.vercel.app/ (repo hjs-ah/aws-study-object)
- v2: skills-built (planned)
- v3: SCORM, accessibility and evaluation (planned)

Home shows a thumbnail per version. Opening one slides the centered navigation to the top, blurs the
framed version in, and offers two views: The build and The Plan. A home icon returns to the thumbnails.

```
npm install
npm run dev
```

Content for each version lives in `src/versions.js`. Placeholders are tracked in `FILLER-REGISTER.md`.
