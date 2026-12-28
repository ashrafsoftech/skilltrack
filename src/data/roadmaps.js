/* Curated, read-only learning roadmaps (TECHNICAL_PLAN.md section 9).
   This is static reference content that ships with the app, not user data.
   The whole structure is recursively frozen so no code can change the source. */

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const child of Object.values(value)) {
      deepFreeze(child);
    }
  }
  return value;
}

export const ROADMAPS = deepFreeze([
  {
    id: 'frontend-development',
    title: 'Frontend Development',
    description:
      'Build modern, accessible web interfaces from semantic HTML and CSS through JavaScript, React and everyday developer tooling.',
    category: 'Frontend',
    difficulty: 'Beginner',
    estimatedDuration: '8–12 weeks',
    skills: [
      {
        title: 'HTML & CSS Fundamentals',
        topics: ['Semantic HTML', 'CSS box model', 'Flexbox and Grid', 'Responsive design'],
      },
      {
        title: 'JavaScript Fundamentals',
        topics: ['Variables and data types', 'Functions and scope', 'DOM manipulation', 'Async JavaScript'],
      },
      {
        title: 'React Basics',
        topics: ['Components and props', 'State and events', 'Lists and forms', 'Effects and data fetching'],
      },
      {
        title: 'Tooling & Build Basics',
        topics: ['Git and version control', 'Package managers', 'Vite and bundling', 'Testing basics'],
      },
    ],
  },
  {
    id: 'backend-development',
    title: 'Backend Development',
    description:
      'Learn how server-side applications are structured, how APIs communicate over HTTP, how data is stored and how to protect an application.',
    category: 'Backend',
    difficulty: 'Intermediate',
    estimatedDuration: '10–14 weeks',
    skills: [
      {
        title: 'Server-Side Language',
        topics: ['Syntax and data structures', 'Modules and packages', 'Error handling', 'Working with files'],
      },
      {
        title: 'HTTP & API Design',
        topics: ['HTTP methods and status codes', 'REST API design', 'JSON and input validation', 'API documentation'],
      },
      {
        title: 'Databases Fundamentals',
        topics: ['Relational data modelling', 'SQL queries', 'Schema design', 'Migrations'],
      },
      {
        title: 'Authentication & Security',
        topics: ['Password hashing', 'Sessions and tokens', 'Input validation', 'Common web vulnerabilities'],
      },
    ],
  },
  {
    id: 'ui-ux-design',
    title: 'UI/UX Design',
    description:
      'Practise the foundations of clear interface design, from layout and typography to wireframes, prototypes and usability testing.',
    category: 'Design',
    difficulty: 'Beginner',
    estimatedDuration: '6–10 weeks',
    skills: [
      {
        title: 'Design Principles',
        topics: ['Visual hierarchy', 'Layout and alignment', 'Contrast and accessibility', 'Design systems'],
      },
      {
        title: 'Typography & Color',
        topics: ['Type scales and pairing', 'Readability', 'Color theory', 'Accessible contrast'],
      },
      {
        title: 'Wireframing & Prototyping',
        topics: ['User flows', 'Low-fidelity wireframes', 'Interactive prototypes', 'Design handoff'],
      },
      {
        title: 'Usability Testing Basics',
        topics: ['Writing test tasks', 'Facilitating sessions', 'Observing behaviour', 'Turning findings into fixes'],
      },
    ],
  },
]);

export function getRoadmapById(roadmapId) {
  return ROADMAPS.find((roadmap) => roadmap.id === roadmapId) ?? null;
}
