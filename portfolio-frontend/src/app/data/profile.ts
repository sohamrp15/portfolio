/**
 * Single source of truth for everything the site says about Soham.
 * The site is deliberately not a copy of the resume: it shows how Soham thinks and works,
 * names domains rather than clients, and leaves the full history to the downloadable PDF.
 * Edit here; every section reads from this file and the page is prerendered from it.
 */

export interface Metric {
  value: number;
  prefix?: string;
  suffix: string;
  label: string;
  context: string;
}

export type CaseVisual = 'taxonomy' | 'workflow' | 'microservices';

export interface CaseStudy {
  slug: string;
  title: string;
  domain: string;
  summary: string;
  problem: string;
  approach: string[];
  architecture: string;
  outcome: { value: string; label: string };
  stack: string[];
  visual: CaseVisual;
}

export interface Principle {
  title: string;
  body: string;
  example: string;
}

export interface Strength {
  name: string;
  proof: string;
  tools: string[];
}

export interface Repo {
  name: string;
  description: string;
  url: string;
  language: string | null;
}

/** Full-time career start (after an internship from Jan to Aug 2022). Experience is computed from this, so it never goes stale. */
export const CAREER_START = new Date(2022, 8, 1); // September 2022

/** Whole years between `start` and `now`. */
export function yearsSince(start: Date, now: Date = new Date()): number {
  let years = now.getFullYear() - start.getFullYear();
  const anniversary = new Date(now.getFullYear(), start.getMonth(), start.getDate());
  if (now < anniversary) years--;
  return Math.max(0, years);
}

export const experienceYears = yearsSince(CAREER_START);

export const profile = {
  name: 'Soham Patadia',
  shortName: 'Soham',
  initials: 'SP',
  role: 'Senior full-stack engineer',
  specialty: '.NET & Angular',
  location: 'Ahmedabad, India',
  timezone: 'IST (UTC+5:30)',
  availability: 'Open to new opportunities',
  siteUrl: 'https://sohampatadia.vercel.app', // TODO: update once the custom domain or Vercel URL is final
  email: 'sohampatadia15@gmail.com',
  githubUser: 'sohamrp15',
  github: 'https://github.com/sohamrp15',
  linkedin: 'https://www.linkedin.com/in/soham-patadia-044a23218/' as string | null,
  resume: '/Soham_Patadia_Resume.pdf',

  intro:
    'Full-stack engineer working across C#, ASP.NET Core and Angular. I design the API, the data model and the interface ' +
    'together, so products stay quick for users and simple for the engineers who come next.',

  about: [
    `For over ${experienceYears} years I've built software for teams in fintech, insurance, CRM, energy and e-commerce. The domains change; what stays the same is the work I enjoy most: turning messy, rule-heavy problems into systems that are clear, fast and safe to change.`,
    "I'm happiest owning a feature end to end, from the first conversation about requirements to watching it run in production. I also enjoy code review and mentoring, because good habits spread faster than good code.",
    'Lately I have been building with LLMs: orchestrating multi-step AI workflows and streaming responses into real products, with the same care for reliability as any other backend.',
  ],

  metrics: [
    { value: experienceYears, suffix: '+ yrs', label: 'Building production software', context: 'Full-time since 2022, across fintech, insurance, CRM, energy and e-commerce' },
    { value: 35, suffix: '%', label: 'Faster API responses', context: 'After re-architecting a CRM into microservices' },
    { value: 30, suffix: '%', label: 'Less frontend effort', context: 'From a shared, themeable component library' },
    { value: 25, suffix: '%', label: 'Higher data throughput', context: 'On high-volume modules after API and query work' },
  ] satisfies Metric[],

  caseStudies: [
    {
      slug: 'compliance-engine',
      title: 'A rules engine for regulated financial reporting',
      domain: 'Fintech · Compliance',
      summary: 'Turning hardcoded accounting rules into data, so a reporting platform could validate annual reports against official taxonomies.',
      problem:
        'Validation rules for two accounting frameworks lived in hardcoded arrays. Every regulatory change meant a code change, a release and the risk of a silent mistake in a financial filing.',
      approach: [
        'Modelled the official XBRL taxonomy as data: a parent-child hierarchy of 165 line items with signed calculation weights and namespacing.',
        'Built a configuration-driven engine that walks the hierarchy to run sum checks, cross-statement checks and multi-year consistency rules.',
        'Kept it safe to ship: secrets in Key Vault, separate database contexts, and CI/CD pipelines for every environment.',
      ],
      architecture: 'Taxonomy import → relational hierarchy in Azure SQL → rule engine walks the tree → results surfaced in Angular.',
      outcome: { value: '0', label: 'defects in production taxonomy imports; new rules are configuration, not code' },
      stack: ['.NET 8', 'Angular', 'Azure SQL', 'Key Vault', 'Azure DevOps', 'XBRL'],
      visual: 'taxonomy',
    },
    {
      slug: 'ai-workflows',
      title: 'A visual builder for multi-step AI workflows',
      domain: 'AI · Automation',
      summary: 'Letting non-technical people compose, run and monitor chains of AI agents without writing code or babysitting failures.',
      problem:
        'Teams wanted to chain LLM calls, branch on the results and trigger them from their delivery tools. Doing that by hand was brittle, and one failed step meant someone had to restart everything.',
      approach: [
        'Designed a node-based workflow builder in Angular with conditional branching, live execution status and run history.',
        'Built the orchestration layer: step sequencing, context passed between agents, retries and automatic error recovery.',
        'Connected runs to the delivery pipeline through webhook triggers, so workflows start where the work already happens.',
      ],
      architecture: 'Angular builder → workflow definition → orchestrator sequences steps → LLM agents with retry and recovery → live status.',
      outcome: { value: 'Auto', label: 'recovery from failed steps, with no human restarting runs' },
      stack: ['OpenAI API', 'Node.js', 'Angular', 'REST', 'Webhooks'],
      visual: 'workflow',
    },
    {
      slug: 'microservices-crm',
      title: 'Re-architecting a CRM for scale',
      domain: 'SaaS · CRM',
      summary: 'Splitting a growing CRM into independently deployable services so several enterprise customers could grow without slowing each other down.',
      problem:
        'One platform served several enterprise customers. As usage grew, API response times climbed and every release touched everything.',
      approach: [
        'Broke the platform into .NET services with clear boundaries, behind a single gateway for the Angular client.',
        'Set up release pipelines across dev, staging and production so each service ships on its own.',
        'Ran the sprints, reviewed the code and mentored the engineers building it.',
      ],
      architecture: 'Angular client → API gateway → domain services (.NET) → SQL Server, each released through its own pipeline.',
      outcome: { value: '35%', label: 'faster average API response time' },
      stack: ['.NET Core', 'Angular', 'Microservices', 'SQL Server', 'Azure'],
      visual: 'microservices',
    },
  ] satisfies CaseStudy[],

  principles: [
    {
      title: 'Model the domain first',
      body: 'Most bugs are a wrong model, not a wrong line of code. I get the data shape right before building features on top of it.',
      example: 'Moving accounting rules from code into a taxonomy table turned every regulation change into a configuration update.',
    },
    {
      title: 'Measure, then optimise',
      body: 'Query plans, response times and throughput decide where performance work goes, not hunches.',
      example: 'Profiling slow APIs and reworking SQL lifted throughput by about 25% on high-volume modules.',
    },
    {
      title: 'Build for the next engineer',
      body: 'Reusable pieces, clear boundaries and honest code review make the second feature cheaper than the first.',
      example: 'A themeable library of 20 Angular components, adopted across 5 projects, cut front-end effort by 30%.',
    },
    {
      title: 'Make releases boring',
      body: 'Pipelines for every environment, secrets out of code and tests in CI mean shipping is routine, not risky.',
      example: 'This site: prerendered front end, tested API, CI on every push and no secrets in the repository.',
    },
  ] satisfies Principle[],

  strengths: [
    {
      name: 'Backend & APIs',
      proof: 'REST APIs and services in ASP.NET Core with clean boundaries, validation and tests, from single apps to microservices.',
      tools: ['C#', 'ASP.NET Core', 'EF Core', 'Microservices'],
    },
    {
      name: 'Frontend craft',
      proof: 'Angular apps with reactive state, reusable component libraries and interfaces that stay fast with lots of data.',
      tools: ['Angular', 'TypeScript', 'RxJS', 'React'],
    },
    {
      name: 'Data & performance',
      proof: 'Schemas that match the domain, and SQL tuned with real query plans when pages or APIs get slow.',
      tools: ['SQL Server', 'Azure SQL', 'PostgreSQL', 'Query tuning'],
    },
    {
      name: 'Cloud & delivery',
      proof: 'Azure hosting, secrets management and CI/CD pipelines that make every environment reproducible.',
      tools: ['Azure', 'Azure DevOps', 'Key Vault', 'Docker'],
    },
    {
      name: 'AI workflows',
      proof: 'LLMs wired into real products: multi-step orchestration, context management and token-efficient streaming.',
      tools: ['OpenAI API', 'Agent orchestration', 'Streaming'],
    },
    {
      name: 'Ownership',
      proof: 'Requirements through production, Agile delivery, code review and mentoring teammates along the way.',
      tools: ['Agile Scrum', 'Code review', 'xUnit / NUnit', 'Mentoring'],
    },
  ] satisfies Strength[],

  /** Rendered at build time and used as a fallback; the live list is fetched from GitHub in the browser. */
  repos: [
    {
      name: 'LifeOS',
      description:
        'A privacy-first personal life operating system for structured reflection, goals, journaling and intelligent guidance.',
      url: 'https://github.com/sohamrp15/LifeOS',
      language: 'C#',
    },
    {
      name: 'portfolio',
      description: 'This site: a prerendered Angular 21 front end and a hardened ASP.NET Core 10 contact API, with CI and tests.',
      url: 'https://github.com/sohamrp15/portfolio',
      language: 'TypeScript',
    },
  ] satisfies Repo[],
} as const;

export type Profile = typeof profile;
