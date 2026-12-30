/* Shared real-UI data setup for Phase 4 capture and review scripts. */

function dateOffset(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

async function readData(page) {
  return page.evaluate(() => JSON.parse(window.localStorage.getItem('skilltrack:v1')).data);
}

async function addProject(page, baseUrl, options) {
  await page.goto(`${baseUrl}/projects`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'New Project', exact: true }).first().click();
  const dialog = page.getByRole('dialog', { name: 'Create Project' });
  await dialog.getByLabel('Title').fill(options.title);
  if (options.description) await dialog.getByLabel('Description').fill(options.description);
  if (options.startDate) await dialog.getByLabel('Start date').fill(options.startDate);
  if (options.targetDate) await dialog.getByLabel('Target date').fill(options.targetDate);
  if (options.status) await dialog.getByLabel('Status').selectOption(options.status);
  if (options.technologies) await dialog.getByLabel('Technologies').fill(options.technologies);
  if (options.repoUrl) await dialog.getByLabel('Repository URL').fill(options.repoUrl);
  if (options.liveUrl) await dialog.getByLabel('Live URL').fill(options.liveUrl);
  await dialog.getByRole('button', { name: 'Create Project' }).click();
  await dialog.waitFor({ state: 'hidden' });
}

async function addTask(page, baseUrl, options) {
  await page.goto(`${baseUrl}/tasks`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'New Task', exact: true }).first().click();
  const dialog = page.getByRole('dialog', { name: 'New Task' });
  await dialog.getByLabel('Title').fill(options.title);
  if (options.description) await dialog.getByLabel('Description').fill(options.description);
  if (options.dueDate) await dialog.getByLabel('Due date').fill(options.dueDate);
  await dialog.getByLabel('Priority').selectOption(options.priority);
  if (options.plan) await dialog.getByLabel('Learning plan').selectOption({ label: options.plan });
  if (options.skill) await dialog.getByLabel('Skill').selectOption({ label: options.skill });
  if (options.project) await dialog.getByLabel('Project').selectOption({ label: options.project });
  await dialog.getByRole('button', { name: 'Create Task' }).click();
  await dialog.waitFor({ state: 'hidden' });
}

async function completeTask(page, baseUrl, title) {
  await page.goto(`${baseUrl}/tasks`, { waitUntil: 'networkidle' });
  await page.getByRole('checkbox', { name: `Mark ${title} complete` }).check();
}

export async function createPhase4Data(page, baseUrl) {
  // Active roadmap plan + one completed skill.
  await page.goto(`${baseUrl}/roadmaps`, { waitUntil: 'networkidle' });
  const roadmapCard = page
    .locator('article')
    .filter({ has: page.getByRole('heading', { name: 'Frontend Development' }) });
  await roadmapCard.getByRole('button', { name: 'Add to My Learning' }).click();
  await page.getByText('Added “Frontend Development” to My Learning.').waitFor();
  const planId = await page.evaluate(() => {
    const saved = JSON.parse(window.localStorage.getItem('skilltrack:v1')).data;
    return saved.plans.find((item) => item.sourceRoadmapId === 'frontend-development').id;
  });

  await page.goto(`${baseUrl}/learning/${planId}`, { waitUntil: 'networkidle' });
  await page
    .getByRole('checkbox', { name: 'Mark HTML & CSS Fundamentals complete' })
    .check();

  // A second, completed plan for real completed-plan metrics.
  await page.goto(`${baseUrl}/learning`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'New Learning Plan' }).click();
  const planDialog = page.getByRole('dialog', { name: 'New learning plan' });
  await planDialog.getByLabel('Title').fill('Completed Foundations');
  await planDialog.getByLabel('Category').fill('Frontend');
  await planDialog.getByRole('button', { name: 'Create plan' }).click();
  await planDialog.waitFor({ state: 'hidden' });
  await page.getByRole('link', { name: 'Completed Foundations', exact: true }).click();
  await page.getByRole('button', { name: 'Mark Completed', exact: true }).click();
  await page.getByRole('button', { name: 'Reopen Plan', exact: true }).waitFor();

  // Two projects: one in-progress with links, one planned without tasks.
  await addProject(page, baseUrl, {
    title: 'Portfolio Website',
    description: 'A responsive personal portfolio with project case studies and dark mode.',
    startDate: dateOffset(-10),
    targetDate: dateOffset(20),
    status: 'in-progress',
    technologies: 'React, Vite, Tailwind CSS, JavaScript',
    repoUrl: 'https://github.com/example/portfolio',
    liveUrl: 'https://portfolio.example.com',
  });
  await addProject(page, baseUrl, {
    title: 'Learning Tracker API',
    description: 'A small REST API for tracking learning goals and study sessions.',
    startDate: dateOffset(2),
    status: 'planned',
    technologies: 'Node.js, Express, SQLite',
    repoUrl: 'https://github.com/example/learning-tracker-api',
  });

  await addTask(page, baseUrl, {
    title: 'Build responsive header',
    description: 'Mobile navigation drawer and desktop navigation links.',
    dueDate: dateOffset(1),
    priority: 'high',
    plan: 'Frontend Development',
    skill: 'HTML & CSS Fundamentals',
    project: 'Portfolio Website',
  });
  await addTask(page, baseUrl, {
    title: 'Set up Vite and Tailwind',
    description: 'Configure the build tool and design tokens.',
    dueDate: dateOffset(-2),
    priority: 'medium',
    plan: 'Frontend Development',
    project: 'Portfolio Website',
  });
  await addTask(page, baseUrl, {
    title: 'Implement project cards',
    description: 'Show project status, stack and links.',
    dueDate: dateOffset(3),
    priority: 'medium',
    plan: 'Frontend Development',
    skill: 'React Basics',
    project: 'Portfolio Website',
  });
  await addTask(page, baseUrl, {
    title: 'Write project README',
    description: 'Document setup, structure and decisions.',
    dueDate: dateOffset(2),
    priority: 'low',
    project: 'Portfolio Website',
  });
  await addTask(page, baseUrl, {
    title: 'Overdue cleanup',
    description: 'Tidy an older learning task.',
    dueDate: dateOffset(-1),
    priority: 'high',
    plan: 'Frontend Development',
  });

  await completeTask(page, baseUrl, 'Set up Vite and Tailwind');
  await completeTask(page, baseUrl, 'Implement project cards');

  const saved = await readData(page);
  return {
    planId,
    projectId: saved.projects.find((project) => project.title === 'Portfolio Website').id,
    completedPlanId: saved.plans.find((plan) => plan.title === 'Completed Foundations').id,
  };
}
