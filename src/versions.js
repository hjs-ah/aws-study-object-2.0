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
    summary: 'Built with prompts alone: concept maps, practice questions, traps, labs and a Claude ask bar.',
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
    status: 'Live',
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
        'v1 showed me that prompting alone can carry an idea a long way. For v2 I wanted a process I could repeat: agree on the design first, use skills built for front-end work, and move learners from reading about AWS to making design decisions.',
      steps: [
        'Planned before building. I mapped the project in Figma with ADDIE for the steps, a version-by-version approach like SAM, and Kirkpatrick levels for evaluation.',
        'Set the design system first. UI UX Pro Max generated the colors, type, spacing and contrast rules, and Frontend Design shaped the layout and the wording.',
        'Turned topics into cases. Learners read a business need, drag AWS services onto a canvas and connect them. They get a verdict that explains every choice, including the ones that do not belong.',
        'Kept the grading in fixed rules, so the same design always gets the same verdict. AI helped build the tool, but it does not score the learner.',
        'Reviewed each build as a learner would, then changed it: a certification picker, a How to Use guide, smaller navigation, and the colors and structure that already worked in v1.',
      ],
      outcome:
        'The skills made good design repeatable, but the direction still came from me: who the learner is, what they need to practice, and when something is not clear enough yet.',
      differently:
        'I would put the cases in front of a few learners earlier, and check every answer against AWS documentation before spending time on polish.',
    },
  },
  {
    id: 'v3',
    label: 'v3',
    name: 'SCORM and evaluation',
    status: 'Live',
    url: '/v3/',
    standard: 'SCORM 1.2',
    download: { href: '/downloads/aws-study-v3-scorm12.zip', label: 'Download package' },
    tagline: 'One case as a SCORM 1.2 module, with a before and after check and a survey.',
    summary: 'Turns one v2 case into a SCORM 1.2 module: before and after checks, 80% to pass, and a survey.',
    shows: ['SCORM', 'Accessibility', 'Learning evaluation'],
    skills: [
      { name: 'Frontend Design', use: 'Carried the v2 design into a step-by-step module.' },
    ],
    plan: {
      draft: true,
      mindset:
        'A learning tool only helps an organization if it runs in the systems they already use and shows whether people learned. v3 takes the case approach from v2 and rebuilds it as a module that any learning management system supporting SCORM 1.2 should be able to run and report on.',
      steps: [
        'Kept it separate from v2 and borrowed the design, so the module stays small and has one job.',
        'Chose SCORM 1.2 because so many learning systems support it.',
        'Let the learner pick one business case, so the practice feels like work they could be given.',
        'Built the path around evidence: a check before, a walkthrough, hands-on practice, flash cards, then a check after with 80% to pass.',
        'Added a new situation to test whether the learning transfers, and a short survey to hear how it landed.',
        'Planned for access from the start: keyboard use and readable contrast now, with captions and a transcript when the video is added.',
      ],
      outcome:
        'The before and after checks show learning, and the survey shows reaction. Those are the first two Kirkpatrick levels. Behavior on the job and business results need real learners over time, so I do not claim them here.',
      differently:
        'I would test in a real learning system from the first week, and write the video script alongside the check questions so both teach the same decisions.',
    },
  },
]
