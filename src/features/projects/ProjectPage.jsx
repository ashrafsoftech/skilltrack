/* Project page (/projects/:projectId): project details, calculated progress,
   technologies, links and a read-only assigned-tasks list (Phase 3). */

import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import {
  ArrowLeft,
  ExternalLink,
  FolderKanban,
  Pencil,
  Trash2,
} from 'lucide-react';
import { Button } from '../../components/Button.jsx';
import { ButtonLink } from '../../components/ButtonLink.jsx';
import { ConfirmDialog } from '../../components/ConfirmDialog.jsx';
import { ProgressBar } from '../../components/ProgressBar.jsx';
import { Toast } from '../../components/Toast.jsx';
import { useToast } from '../../components/useToast.js';
import { getTodayString } from '../../lib/dates.js';
import { getProjectProgress } from '../../lib/selectors.js';
import { useAppStore } from '../../store/useAppStore.js';
import { getProjectDeleteMessage } from './deleteMessages.js';
import { formatProjectDate, getProjectTaskStats } from './projectHelpers.js';
import { ProjectFormModal } from './ProjectFormModal.jsx';
import { ProjectStatusBadge } from './ProjectStatusBadge.jsx';
import { ProjectTaskList } from './ProjectTaskList.jsx';

export function ProjectPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();

  const projects = useAppStore((state) => state.data.projects);
  const tasks = useAppStore((state) => state.data.tasks);
  const plans = useAppStore((state) => state.data.plans);
  const skills = useAppStore((state) => state.data.skills);
  const topics = useAppStore((state) => state.data.topics);
  const updateProject = useAppStore((state) => state.updateProject);
  const deleteProject = useAppStore((state) => state.deleteProject);

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const { toast, showToast, dismiss } = useToast();

  const todayString = getTodayString();
  const plansById = useMemo(() => new Map(plans.map((plan) => [plan.id, plan])), [plans]);
  const skillsById = useMemo(() => new Map(skills.map((skill) => [skill.id, skill])), [skills]);
  const topicsById = useMemo(() => new Map(topics.map((topic) => [topic.id, topic])), [topics]);

  const project = projects.find((item) => item.id === projectId) ?? null;

  if (!project) {
    return (
      <>
        <div className="mb-4">
          <Link
            to="/projects"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-sm)] text-sm font-medium text-fg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:min-h-9"
          >
            <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
            Back to My Projects
          </Link>
        </div>
        <div className="mx-auto mt-8 flex w-full max-w-[480px] flex-col items-center rounded-[var(--radius-lg)] border border-border bg-surface px-6 py-8 text-center shadow-[var(--shadow-sm)]">
          <h1 className="text-2xl font-bold leading-[1.25] tracking-[-0.02em] text-fg">
            Project
          </h1>
          <p className="mt-2 text-sm leading-[1.5] text-fg-muted">
            Project not found. It may have been deleted or the link is incorrect.
          </p>
          <ButtonLink to="/projects" className="mt-4" aria-label="Back to My Projects list">
            Back to My Projects
          </ButtonLink>
        </div>
      </>
    );
  }

  const projectTasks = tasks.filter((task) => task.projectId === project.id);
  const progress = getProjectProgress(project, tasks);
  const { total, completed } = getProjectTaskStats(project, tasks);
  const hasLinks = Boolean(project.repoUrl || project.liveUrl);

  function handleEditSubmit(values) {
    updateProject(project.id, values);
    showToast(`Updated project “${values.title}”.`);
    setEditOpen(false);
  }

  function handleConfirmDelete() {
    const deletedTitle = project.title;
    setDeleteOpen(false);
    deleteProject(project.id);
    navigate('/projects', {
      state: { toast: { message: `Deleted project “${deletedTitle}”.`, tone: 'success' } },
    });
  }

  return (
    <>
      <div className="mb-4">
        <Link
          to="/projects"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-sm)] text-sm font-medium text-fg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:min-h-9"
        >
          <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
          Back to My Projects
        </Link>
      </div>

      <header className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between lg:gap-6">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <h1 className="break-words text-2xl font-bold leading-[1.25] tracking-[-0.02em] text-fg lg:text-[28px]">
              {project.title}
            </h1>
            <ProjectStatusBadge status={project.status} />
          </div>
          {project.description ? (
            <p className="mt-2 max-w-[72ch] whitespace-pre-line text-[15px] leading-[1.6] text-fg-muted">
              {project.description}
            </p>
          ) : null}
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-fg-muted">
            <span>Started: {formatProjectDate(project.startDate)}</span>
            {project.targetDate ? (
              <span>Target: {formatProjectDate(project.targetDate)}</span>
            ) : null}
          </div>
        </div>
        <div className="grid w-full shrink-0 grid-cols-2 gap-2 sm:flex sm:w-auto sm:items-center">
          <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)}>
            <Pencil size={15} strokeWidth={1.75} aria-hidden="true" />
            Edit
          </Button>
          <Button variant="dangerOutline" size="sm" onClick={() => setDeleteOpen(true)}>
            <Trash2 size={15} strokeWidth={1.75} aria-hidden="true" />
            Delete
          </Button>
        </div>
      </header>

      <section
        aria-label="Project summary"
        className="mb-6 grid grid-cols-1 gap-5 rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-[var(--shadow-sm)] lg:grid-cols-2 lg:gap-6 lg:p-6"
      >
        <div>
          <div className="flex items-center justify-between gap-3">
            <p className="text-[13px] font-semibold uppercase tracking-[0.03em] text-fg-muted">
              Progress
            </p>
            <span className="text-xs font-medium tabular-nums text-fg-muted">
              {progress === null
                ? 'No tasks yet'
                : `${progress}% (${completed}/${total} ${total === 1 ? 'task' : 'tasks'})`}
            </span>
          </div>
          <div className="mt-2">
            <ProgressBar
              value={progress}
              size="md"
              label={`${project.title} progress`}
              emptyLabel="No tasks yet"
              showValue={false}
            />
          </div>
        </div>

        <div>
          <p className="text-[13px] font-semibold uppercase tracking-[0.03em] text-fg-muted">
            Technologies
          </p>
          {project.technologies.length === 0 ? (
            <p className="mt-2 text-[13px] text-fg-muted">None listed</p>
          ) : (
            <ul
              role="list"
              aria-label={`Technologies for ${project.title}`}
              className="mt-2 flex flex-wrap gap-1.5"
            >
              {project.technologies.map((technology) => (
                <li
                  key={technology}
                  role="listitem"
                  className="max-w-[180px] truncate rounded-[var(--radius-sm)] bg-surface-muted px-2 py-0.5 text-xs font-medium leading-[1.3] text-fg-muted"
                >
                  {technology}
                </li>
              ))}
            </ul>
          )}

          <p className="mt-4 text-[13px] font-semibold uppercase tracking-[0.03em] text-fg-muted">
            Links
          </p>
          {hasLinks ? (
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
              {project.repoUrl ? (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Repository for ${project.title} (opens in new tab)`}
                  className="inline-flex min-h-10 items-center gap-1 rounded-[var(--radius-sm)] text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:min-h-9"
                >
                  Repository
                  <ExternalLink size={14} strokeWidth={1.75} aria-hidden="true" />
                </a>
              ) : null}
              {project.liveUrl ? (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Live site for ${project.title} (opens in new tab)`}
                  className="inline-flex min-h-10 items-center gap-1 rounded-[var(--radius-sm)] text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:min-h-9"
                >
                  Live Demo
                  <ExternalLink size={14} strokeWidth={1.75} aria-hidden="true" />
                </a>
              ) : null}
            </div>
          ) : (
            <p className="mt-2 text-[13px] text-fg-muted">No links added</p>
          )}
        </div>
      </section>

      <section aria-labelledby="assigned-tasks-heading">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2
              id="assigned-tasks-heading"
              className="text-lg font-semibold leading-[1.35] text-fg"
            >
              Assigned Tasks
            </h2>
            <span className="rounded-full bg-surface-muted px-2 py-0.5 text-xs font-medium text-fg-muted">
              {projectTasks.length}
            </span>
          </div>
          <Link
            to="/tasks"
            className="inline-flex min-h-10 items-center rounded-[var(--radius-sm)] text-[13px] font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:min-h-9"
          >
            Manage in My Tasks →
          </Link>
        </div>

        {projectTasks.length === 0 ? (
          <div className="rounded-[var(--radius-lg)] border border-border bg-surface px-6 py-6 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-surface-muted text-fg-muted">
              <FolderKanban size={24} strokeWidth={1.75} aria-hidden="true" />
            </div>
            <p className="mt-3 text-sm leading-[1.5] text-fg-muted">
              No tasks assigned to this project yet.
            </p>
            <ButtonLink to="/tasks" variant="secondary" size="sm" className="mt-3">
              Go to My Tasks
            </ButtonLink>
          </div>
        ) : (
          <ProjectTaskList
            tasks={projectTasks}
            todayString={todayString}
            plansById={plansById}
            skillsById={skillsById}
            topicsById={topicsById}
          />
        )}
      </section>

      <ProjectFormModal
        isOpen={editOpen}
        mode="edit"
        project={project}
        onClose={() => setEditOpen(false)}
        onSubmit={handleEditSubmit}
      />

      <ConfirmDialog
        isOpen={deleteOpen}
        title="Delete project?"
        confirmLabel="Delete Project"
        onCancel={() => setDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
      >
        {getProjectDeleteMessage(project, tasks)}
      </ConfirmDialog>

      <Toast toast={toast} onDismiss={dismiss} />
    </>
  );
}
