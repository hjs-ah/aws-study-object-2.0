// Content for the three versions. Anything marked draft: true is a placeholder
// and is listed in FILLER-REGISTER.md. Clear it before sharing the site.

// The Plan frame in the Figma file "AWS Study evolution". The site embeds it view-only.
// The file must be shared as "Anyone with the link can view" for the embed to load.
// Give a version its own figmaNode once it has its own frame (node-id with a dash, e.g. '7-3').
export const FIGMA = {
  fileKey: 'CuzbU3aVUDgJ7qfsyHqpiz',
  fileName: 'AWS-Study-evolution',
  planNode: '7-3',
}

export const VERSIONS = [
  {
    id: 'v1',
    label: 'v1',
    name: 'Fully prompted',
    status: 'Live',
    url: 'https://aws-study-object.vercel.app/',
    tagline: 'What prompting alone produced.',
    shows: ['Prompting', 'Rapid prototyping', 'Content modeling'],
    skills: [],
    skillsNote: 'None. This version came from prompts alone.',
    plan: {
      mindset:
        'I built v1 for young people served by nonprofit organizations I have partnered with over the past six years. I sent it to their leaders to spark interest in cloud technology and, over time, help young people earn AWS certifications that widen their career options. No one would be proctoring or standing beside them, so the tool had to teach, test and encourage on its own, at any hour and without a classroom.',
      steps: [
        'Started with one prompt: build a learning object that helps people build competency toward the AWS Solutions Architect Associate and practitioner-level exams.',
        'Set the bar for the experience: clear, easy to engage with, and built on standard enablement measures, so learners could test themselves and judge their own comfort with the content.',
        'Worked within real limits. I was using an earlier Claude Sonnet model and learning to prompt at the same time, so I ran out of tokens and sometimes had to fall back on a less capable model.',
        'Leaned on my own experience with design and end users to steer the prompts. Some pieces stayed unfinished because I did not yet know I could ask the agent to complete them.',
        'Chose to keep building with AI. It took administrative work off my plate and let me think harder about the learner.',
      ],
      outcome:
        'Prompting alone can produce a complete, usable study tool when the person prompting knows the learner. It also showed me where prompting runs out, which led to v2 and v3.',
      differently:
        'I would start with the latest agent tools, integrations and skills, and anchor the build in industry standards, so both the build and the learner experience are stronger from day one.',
    },
  },
  {
    id: 'v2',
    label: 'v2',
    name: 'Skills-built',
    status: 'In progress',
    url: '/v2/',
    tagline: 'Pick a case, place the services, get a verdict.',
    summary: 'Builds on v1 with Claude front-end skills: draggable cases, a verdict and flash cards.',
    shows: ['Front-end design', 'Interaction design', 'Assessment design'],
    skills: [
      { name: 'UI UX Pro Max', use: 'Generated the design system: colors, type, spacing and contrast rules.' },
      { name: 'Frontend Design', use: 'Shaped the layout, the draggable canvas and the wording.' },
    ],
    plan: {
      draft: true,
      mindset:
        'Draft: why the second version moves from prompting to reusable skills and a Figma-led design process.',
      steps: [
        'Draft: Figma wireframes first, then the build.',
        'Draft: the scenario format and the grader.',
      ],
      outcome: 'Draft: what changed between v1 and v2, and what the skills made repeatable.',
    },
  },
  {
    id: 'v3',
    label: 'v3',
    name: 'SCORM and evaluation',
    status: 'First build',
    url: '/v3/',
    standard: 'SCORM 1.2',
    download: { href: '/downloads/aws-study-v3-scorm12.zip', label: 'Download the SCORM 1.2 package' },
    tagline: 'One case as a SCORM 1.2 module, with a before and after check and a survey.',
    summary: 'Turns one v2 case into a SCORM 1.2 module: before and after checks, 80% to pass, and a survey.',
    shows: ['SCORM', 'Accessibility', 'Learning evaluation'],
    skills: [
      { name: 'Frontend Design', use: 'Carried the v2 design into a step-by-step module.' },
    ],
    plan: {
      draft: true,
      mindset:
        'Draft: why v3 treats the learning object as a standards-compliant module that can be measured.',
      steps: [
        'Draft: the storyboard, the script and the video.',
        'Draft: the pre and post knowledge check and the survey.',
      ],
      outcome: 'Draft: what the module reports to an LMS, and how its results are read.',
    },
  },
]
