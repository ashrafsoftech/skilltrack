/* Zod schemas for SkillTrack's saved data.
   These schemas are the single source of truth for the persisted data shape.
   The JSDoc @typedef blocks let editors show hints while keeping plain JavaScript. */

import { z } from 'zod';

// The schema version this app writes. Future migrations upgrade older data to it.
export const CURRENT_SCHEMA_VERSION = 1;

const id = z.string().min(1);
const nullableId = id.nullable();
// Date-only fields are "YYYY-MM-DD" strings in the user's local calendar,
// which avoids time-zone bugs when deciding whether a task is overdue.
const dateOnly = z.iso.date();
const nullableDateOnly = dateOnly.nullable();
// Timestamps are full ISO strings, for example "2026-12-24T20:15:00.000Z".
const timestamp = z.iso.datetime();
const nullableTimestamp = timestamp.nullable();

/**
 * @typedef {Object} Plan
 * @property {string} id
 * @property {string} title
 * @property {string} description
 * @property {string} category
 * @property {string} startDate
 * @property {string|null} targetDate
 * @property {'active'|'completed'} status
 * @property {string|null} sourceRoadmapId
 * @property {string} createdAt
 * @property {string} updatedAt
 */
export const planSchema = z.object({
  id,
  title: z.string().min(1),
  description: z.string(),
  category: z.string(),
  startDate: dateOnly,
  targetDate: nullableDateOnly,
  status: z.enum(['active', 'completed']),
  sourceRoadmapId: nullableId,
  createdAt: timestamp,
  updatedAt: timestamp,
});

/**
 * @typedef {Object} Skill
 * @property {string} id
 * @property {string} planId
 * @property {string} title
 * @property {string} description
 * @property {number} order
 * @property {boolean} completed
 * @property {string|null} completedAt
 * @property {string|null} targetDate
 */
export const skillSchema = z.object({
  id,
  planId: id,
  title: z.string().min(1),
  description: z.string(),
  order: z.number(),
  completed: z.boolean(),
  completedAt: nullableTimestamp,
  targetDate: nullableDateOnly,
});

/**
 * @typedef {Object} Topic
 * @property {string} id
 * @property {string} skillId
 * @property {string} title
 * @property {number} order
 * @property {boolean} completed
 * @property {string|null} completedAt
 */
export const topicSchema = z.object({
  id,
  skillId: id,
  title: z.string().min(1),
  order: z.number(),
  completed: z.boolean(),
  completedAt: nullableTimestamp,
});

// A topic link requires a skill link, and a skill link requires a plan link.
// The remaining rule (the skill belongs to that plan) is kept true by actions.
function addLinkHierarchyIssues(value, context) {
  if (value.topicId !== null && value.skillId === null) {
    context.addIssue({
      code: 'custom',
      path: ['topicId'],
      message: 'A topic link requires a skill link.',
    });
  }
  if (value.skillId !== null && value.planId === null) {
    context.addIssue({
      code: 'custom',
      path: ['skillId'],
      message: 'A skill link requires a plan link.',
    });
  }
}

/**
 * @typedef {Object} Task
 * @property {string} id
 * @property {string} title
 * @property {string} description
 * @property {string|null} dueDate
 * @property {'low'|'medium'|'high'} priority
 * @property {'pending'|'completed'} status
 * @property {string|null} completedAt
 * @property {string|null} planId
 * @property {string|null} skillId
 * @property {string|null} topicId
 * @property {string|null} projectId
 * @property {string} createdAt
 */
export const taskSchema = z
  .object({
    id,
    title: z.string().min(1),
    description: z.string(),
    dueDate: nullableDateOnly,
    priority: z.enum(['low', 'medium', 'high']),
    status: z.enum(['pending', 'completed']),
    completedAt: nullableTimestamp,
    planId: nullableId,
    skillId: nullableId,
    topicId: nullableId,
    projectId: nullableId,
    createdAt: timestamp,
  })
  .superRefine(addLinkHierarchyIssues);

/**
 * @typedef {Object} Resource
 * @property {string} id
 * @property {string} title
 * @property {'video'|'article'|'documentation'|'tutorial'|'note'} type
 * @property {string|null} url
 * @property {string} description
 * @property {string|null} planId
 * @property {string|null} skillId
 * @property {string|null} topicId
 * @property {'saved'|'completed'} status
 * @property {string} createdAt
 */
export const resourceSchema = z
  .object({
    id,
    title: z.string().min(1),
    type: z.enum(['video', 'article', 'documentation', 'tutorial', 'note']),
    url: z.string().nullable(),
    description: z.string(),
    planId: nullableId,
    skillId: nullableId,
    topicId: nullableId,
    status: z.enum(['saved', 'completed']),
    createdAt: timestamp,
  })
  .superRefine((value, context) => {
    addLinkHierarchyIssues(value, context);
    // A URL is required for every resource type except personal notes.
    if (value.type !== 'note' && (value.url === null || value.url.trim() === '')) {
      context.addIssue({
        code: 'custom',
        path: ['url'],
        message: 'A URL is required for non-note resources.',
      });
    }
  });

/**
 * @typedef {Object} Project
 * @property {string} id
 * @property {string} title
 * @property {string} description
 * @property {string} startDate
 * @property {string|null} targetDate
 * @property {'planned'|'in-progress'|'on-hold'|'completed'} status
 * @property {string[]} technologies
 * @property {string|null} repoUrl
 * @property {string|null} liveUrl
 * @property {string} createdAt
 * @property {string} updatedAt
 */
export const projectSchema = z.object({
  id,
  title: z.string().min(1),
  description: z.string(),
  startDate: dateOnly,
  targetDate: nullableDateOnly,
  status: z.enum(['planned', 'in-progress', 'on-hold', 'completed']),
  technologies: z.array(z.string()),
  repoUrl: z.string().nullable(),
  liveUrl: z.string().nullable(),
  createdAt: timestamp,
  updatedAt: timestamp,
});

/**
 * @typedef {Object} ActivityEntry
 * @property {string} id
 * @property {string} type
 * @property {string} entityType
 * @property {string} entityId
 * @property {string} label
 * @property {string} timestamp
 */
export const activitySchema = z.object({
  id,
  type: z.string().min(1),
  entityType: z.string().min(1),
  entityId: id,
  label: z.string(),
  timestamp,
});

/**
 * @typedef {Object} Settings
 * @property {'system'|'light'|'dark'} theme
 * @property {{ name: string }} profile
 * @property {{ target: number }} weeklyGoal
 * @property {{ enabled: boolean }} reminders
 * @property {Object} learningPreferences
 */
export const settingsSchema = z.object({
  theme: z.enum(['system', 'light', 'dark']),
  profile: z.object({
    name: z.string(),
  }),
  weeklyGoal: z.object({
    target: z.number().int().min(0),
  }),
  reminders: z.object({
    enabled: z.boolean(),
  }),
  // Reserved for later phases; an empty object for now.
  learningPreferences: z.object({}),
});

/**
 * @typedef {Object} AppData
 * @property {Plan[]} plans
 * @property {Skill[]} skills
 * @property {Topic[]} topics
 * @property {Task[]} tasks
 * @property {Resource[]} resources
 * @property {Project[]} projects
 * @property {ActivityEntry[]} activity
 * @property {Settings} settings
 */
export const appDataSchema = z.object({
  plans: z.array(planSchema),
  skills: z.array(skillSchema),
  topics: z.array(topicSchema),
  tasks: z.array(taskSchema),
  resources: z.array(resourceSchema),
  projects: z.array(projectSchema),
  activity: z.array(activitySchema),
  settings: settingsSchema,
});

// Only the envelope is validated before migration: a positive whole schemaVersion
// and a plain object for data. Inner data is checked later against the current schema.
export const envelopeSchema = z.object({
  schemaVersion: z.number().int().min(1),
  data: z.custom(
    (value) => typeof value === 'object' && value !== null && !Array.isArray(value),
    'data must be an object'
  ),
});

// ---------------------------------------------------------------------------
// Phase 1 input validation
// The same schemas validate store action input and drive inline form errors.
// Dates are compared as "YYYY-MM-DD" calendar strings, never with new Date().
// ---------------------------------------------------------------------------

const titleInput = z.string().trim().min(1, 'Title is required.');
const categoryInput = z.string().trim().min(1, 'Category is required.');
const friendlyDate = z.iso.date({ error: 'Enter a valid date (YYYY-MM-DD).' });
const optionalDateInput = z
  .union([friendlyDate, z.literal(''), z.null()])
  .transform((value) => (value === '' || value === null ? null : value))
  .default(null);

function addPlanDateIssue(value, context) {
  if (value.targetDate !== null && value.targetDate < value.startDate) {
    context.addIssue({
      code: 'custom',
      path: ['targetDate'],
      message: 'Target date must be on or after the start date.',
    });
  }
}

// Full plan fields: validates create input and the merged result of an update.
export const planFieldsSchema = z
  .object({
    title: titleInput,
    description: z.string(),
    category: categoryInput,
    startDate: friendlyDate,
    targetDate: optionalDateInput,
    status: z.enum(['active', 'completed']),
  })
  .superRefine(addPlanDateIssue);

export const planCreateInputSchema = z
  .object({
    title: titleInput,
    description: z.string().optional().default(''),
    category: categoryInput,
    startDate: friendlyDate,
    targetDate: optionalDateInput,
  })
  .superRefine(addPlanDateIssue);

export const skillCreateInputSchema = z.object({
  title: titleInput,
  description: z.string().optional().default(''),
  targetDate: optionalDateInput,
});

// Only these skill fields are editable; completion fields change only through
// syncSkillCompletion.
export const skillEditableFieldsSchema = z.object({
  title: titleInput,
  description: z.string(),
  targetDate: optionalDateInput,
});

export const topicInputSchema = z.object({
  title: titleInput,
});

// ---------------------------------------------------------------------------
// Phase 2 input validation: tasks and resources.
// Same rules drive store actions and inline form messages.
// ---------------------------------------------------------------------------

const optionalLinkId = z
  .union([z.string().trim().min(1), z.literal(''), z.null()])
  .transform((value) => (value === '' || value === null ? null : value))
  .default(null);

const taskPriority = z.enum(['low', 'medium', 'high']);
const resourceType = z.enum(['video', 'article', 'documentation', 'tutorial', 'note']);

const resourceUrlInput = z
  .union([z.string(), z.null()])
  .transform((value) => {
    if (typeof value !== 'string') {
      return null;
    }
    const trimmed = value.trim();
    return trimmed === '' ? null : trimmed;
  })
  .default(null);

// Task create/update input. status, completedAt, id and createdAt are
// intentionally not accepted here. projectId is an optional independent link
// (a task may link to both a learning plan and a project).
export const taskInputSchema = z
  .object({
    title: titleInput,
    description: z.string().optional().default(''),
    dueDate: optionalDateInput,
    priority: taskPriority.default('medium'),
    planId: optionalLinkId,
    skillId: optionalLinkId,
    topicId: optionalLinkId,
    projectId: optionalLinkId,
  })
  .superRefine(addLinkHierarchyIssues);

// Resource input. planId is fixed to the current Learning Details plan.
export const resourceInputSchema = z
  .object({
    title: titleInput,
    type: resourceType,
    url: resourceUrlInput,
    description: z.string().optional().default(''),
    planId: z.string().trim().min(1, 'Plan is required.'),
    skillId: optionalLinkId,
    topicId: optionalLinkId,
  })
  .superRefine((value, context) => {
    addLinkHierarchyIssues(value, context);
    if (value.type !== 'note' && value.url === null) {
      context.addIssue({
        code: 'custom',
        path: ['url'],
        message: 'A URL is required for non-note resources.',
      });
    }
  });

// ---------------------------------------------------------------------------
// Phase 3 input validation: projects.
// The project date ordering rule lives here only, never in projectSchema, so
// previously saved project data remains valid.
// ---------------------------------------------------------------------------

const projectStatus = z.enum(['planned', 'in-progress', 'on-hold', 'completed']);

// repoUrl and liveUrl are optional free-text values: trim supplied text,
// convert blank/whitespace to null, and do not validate URL formatting (D4).
const optionalUrlInput = z
  .union([z.string(), z.null()])
  .transform((value) => {
    if (typeof value !== 'string') {
      return null;
    }
    const trimmed = value.trim();
    return trimmed === '' ? null : trimmed;
  })
  .default(null);

// Technologies arrive from the form as comma-separated text (or as a string
// array from actions/tests). Split, trim, remove empties and deduplicate
// case-insensitively, preserving the first occurrence's capitalization (D5).
const technologiesInput = z
  .union([z.string(), z.array(z.string())])
  .optional()
  .transform((value) => {
    const entries = typeof value === 'string' ? value.split(',') : (value ?? []);
    const seen = new Set();
    const result = [];
    for (const entry of entries) {
      const trimmed = entry.trim();
      if (trimmed === '') {
        continue;
      }
      const key = trimmed.toLowerCase();
      if (seen.has(key)) {
        continue;
      }
      seen.add(key);
      result.push(trimmed);
    }
    return result;
  });

function addProjectDateIssue(value, context) {
  if (value.targetDate !== null && value.targetDate < value.startDate) {
    context.addIssue({
      code: 'custom',
      path: ['targetDate'],
      message: 'Target date must be on or after the start date.',
    });
  }
}

// Full project create/update input. projectSchema stays unchanged; updateProject
// validates the merged project with this schema.
export const projectInputSchema = z
  .object({
    title: titleInput,
    description: z.string().optional().default(''),
    startDate: friendlyDate,
    targetDate: optionalDateInput,
    status: projectStatus.default('planned'),
    technologies: technologiesInput,
    repoUrl: optionalUrlInput,
    liveUrl: optionalUrlInput,
  })
  .superRefine(addProjectDateIssue);

// ---------------------------------------------------------------------------
// Phase 4 input validation: weekly learning goal.
// The existing settingsSchema entity shape stays unchanged; this schema is
// only for the Settings form and the pure updateWeeklyGoal action.
// ---------------------------------------------------------------------------

const weeklyGoalTargetInput = z
  .union([z.string(), z.number()])
  .transform((value) => {
    if (typeof value === 'string') {
      const trimmed = value.trim();
      return trimmed === '' ? Number.NaN : Number(trimmed);
    }
    return value;
  })
  .refine((value) => Number.isInteger(value) && value >= 0 && value <= 99, {
    message: 'Enter a whole number from 0 to 99.',
  });

export const weeklyGoalInputSchema = z.object({
  target: weeklyGoalTargetInput,
});
