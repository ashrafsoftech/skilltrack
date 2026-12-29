/* Curated, read-only recommended learning resources (Phase 2).
   Static reference content, not user data. The whole structure is recursively
   frozen so accidental changes throw in development. */

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const child of Object.values(value)) {
      deepFreeze(child);
    }
  }
  return value;
}

export const RECOMMENDED_RESOURCES = deepFreeze([
  {
    id: 'mdn-web-docs',
    title: 'MDN Web Docs',
    description: 'Reference documentation for HTML, CSS, JavaScript and web accessibility.',
    type: 'documentation',
    url: 'https://developer.mozilla.org/',
    category: 'Frontend',
  },
  {
    id: 'react-learn',
    title: 'React Learn',
    description: 'Official React tutorials covering components, state, lists, forms and effects.',
    type: 'tutorial',
    url: 'https://react.dev/learn',
    category: 'Frontend',
  },
  {
    id: 'web-dev-articles',
    title: 'web.dev Articles',
    description: 'Practical articles on modern web performance, CSS and responsive design.',
    type: 'article',
    url: 'https://web.dev/',
    category: 'Frontend',
  },
  {
    id: 'node-docs',
    title: 'Node.js Documentation',
    description: 'Server-side JavaScript runtime guides and API reference.',
    type: 'documentation',
    url: 'https://nodejs.org/en/learn',
    category: 'Backend',
  },
  {
    id: 'mdn-http',
    title: 'MDN HTTP Guide',
    description: 'How HTTP methods, status codes and headers work for APIs.',
    type: 'article',
    url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP',
    category: 'Backend',
  },
  {
    id: 'postgres-tutorial',
    title: 'PostgreSQL Tutorial',
    description: 'Database fundamentals, SQL queries and schema design for relational data.',
    type: 'tutorial',
    url: 'https://www.postgresql.org/docs/current/tutorial.html',
    category: 'Backend',
  },
  {
    id: 'nng-ux-research',
    title: 'Nielsen Norman Group — UX Research',
    description: 'UX research articles on usability testing, user flows and interface design.',
    type: 'article',
    url: 'https://www.nngroup.com/articles/',
    category: 'Design',
  },
  {
    id: 'material-design',
    title: 'Material Design Guidelines',
    description: 'Design system guidance for layout, typography, colour and accessibility.',
    type: 'documentation',
    url: 'https://m3.material.io/',
    category: 'Design',
  },
  {
    id: 'web-a11y',
    title: 'Web Accessibility Guidelines',
    description: 'Practical guidance for accessible contrast, focus and form labels.',
    type: 'article',
    url: 'https://www.w3.org/WAI/fundamentals/accessibility-intro/',
    category: 'Design',
  },
]);

// Approved matching rule: compare the plan category with the resource category
// after trimming and lowercasing. A plan with no matching category gets [].
export function getRecommendedResourcesForPlan(plan) {
  const planCategory = (plan?.category ?? '').trim().toLowerCase();
  if (!planCategory) {
    return [];
  }
  return RECOMMENDED_RESOURCES.filter(
    (resource) => resource.category.trim().toLowerCase() === planCategory
  );
}

// Categories present in the static list, useful for tests and display.
export const RECOMMENDED_RESOURCE_CATEGORIES = ['Frontend', 'Backend', 'Design'];
