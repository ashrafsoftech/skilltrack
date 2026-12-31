/* Learning Details page: one plan with its ordered skills and topics.
   Supports simple tracking (skill checkbox) and detailed tracking (topics). */

import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { CheckCircle2, ChevronLeft, Circle, Plus, SearchX } from 'lucide-react';
import { Button } from '../../components/Button.jsx';
import { ButtonLink } from '../../components/ButtonLink.jsx';
import { CategoryPill } from '../../components/CategoryPill.jsx';
import { ConfirmDialog } from '../../components/ConfirmDialog.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { ProgressBar } from '../../components/ProgressBar.jsx';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { Toast } from '../../components/Toast.jsx';
import { useToast } from '../../components/useToast.js';
import { getRecommendedResourcesForPlan } from '../../data/recommendedResources.js';
import { getPlanProgress } from '../../lib/selectors.js';
import { useAppStore } from '../../store/useAppStore.js';
import { ResourceFormModal } from '../resources/ResourceFormModal.jsx';
import { TaskFormModal } from '../tasks/TaskFormModal.jsx';
import {
  getPlanDeleteMessage,
  getSkillDeleteMessage,
  getTopicDeleteMessage,
} from './deleteMessages.js';
import { PlanFormModal } from './PlanFormModal.jsx';
import { PlanResourcesSection } from './PlanResourcesSection.jsx';
import { RecommendedResourcesSection } from './RecommendedResourcesSection.jsx';
import { SkillCard } from './SkillCard.jsx';
import { SkillFormModal } from './SkillFormModal.jsx';
import { TopicFormModal } from './TopicFormModal.jsx';

export function LearningDetailsPage() {
  const { planId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const plans = useAppStore((state) => state.data.plans);
  const skills = useAppStore((state) => state.data.skills);
  const topics = useAppStore((state) => state.data.topics);
  const resources = useAppStore((state) => state.data.resources);
  const tasks = useAppStore((state) => state.data.tasks);
  const updatePlan = useAppStore((state) => state.updatePlan);
  const deletePlan = useAppStore((state) => state.deletePlan);
  const createSkill = useAppStore((state) => state.createSkill);
  const updateSkill = useAppStore((state) => state.updateSkill);
  const deleteSkill = useAppStore((state) => state.deleteSkill);
  const toggleSkillComplete = useAppStore((state) => state.toggleSkillComplete);
  const createTopic = useAppStore((state) => state.createTopic);
  const updateTopic = useAppStore((state) => state.updateTopic);
  const deleteTopic = useAppStore((state) => state.deleteTopic);
  const toggleTopicComplete = useAppStore((state) => state.toggleTopicComplete);
  const createResource = useAppStore((state) => state.createResource);
  const updateResource = useAppStore((state) => state.updateResource);
  const deleteResource = useAppStore((state) => state.deleteResource);
  const toggleResourceComplete = useAppStore((state) => state.toggleResourceComplete);
  const createTask = useAppStore((state) => state.createTask);

  const [expandedSkillIds, setExpandedSkillIds] = useState(() => new Set());
  const [planFormOpen, setPlanFormOpen] = useState(false);
  const [skillForm, setSkillForm] = useState({ open: false, mode: 'create', skill: null });
  const [topicForm, setTopicForm] = useState({
    open: false,
    mode: 'create',
    skillId: null,
    topic: null,
  });
  const [resourceForm, setResourceForm] = useState({
    open: false,
    mode: 'create',
    resource: null,
  });
  const [taskForm, setTaskForm] = useState({ open: false, prefill: null });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const { toast: localToast, showToast, dismiss } = useToast();

  const routeToast = location.state?.toast ?? null;
  const activeToast = localToast ?? routeToast;

  function handleDismissToast() {
    if (localToast) {
      dismiss();
    } else if (routeToast) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }

  const plan = plans.find((item) => item.id === planId);

  if (!plan) {
    return (
      <>
        <PageHeader title="Learning Details" subtitle="Skills and topics for this learning plan." />
        <EmptyState
          icon={SearchX}
          title="Plan not found"
          description="This learning plan does not exist or may have been deleted."
        >
          <ButtonLink to="/learning">Back to My Learning</ButtonLink>
        </EmptyState>
        <Toast toast={activeToast} onDismiss={handleDismissToast} />
      </>
    );
  }

  const planSkills = skills
    .filter((skill) => skill.planId === plan.id)
    .slice()
    .sort((a, b) => a.order - b.order);
  const planResources = resources
    .filter((resource) => resource.planId === plan.id)
    .slice()
    .sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
  const recommendations = getRecommendedResourcesForPlan(plan);
  const skillsById = new Map(planSkills.map((skill) => [skill.id, skill]));
  const topicsById = new Map(topics.map((topic) => [topic.id, topic]));
  const progress = getPlanProgress(plan, skills, topics);
  const isCompleted = plan.status === 'completed';

  function toggleExpanded(skillId) {
    setExpandedSkillIds((previous) => {
      const next = new Set(previous);
      if (next.has(skillId)) {
        next.delete(skillId);
      } else {
        next.add(skillId);
      }
      return next;
    });
  }

  function handlePlanSubmit(values) {
    updatePlan(plan.id, values);
    showToast(`Updated plan “${values.title}”.`);
    setPlanFormOpen(false);
  }

  function handleTogglePlanStatus() {
    const nextStatus = plan.status === 'active' ? 'completed' : 'active';
    updatePlan(plan.id, { status: nextStatus });
    showToast(nextStatus === 'completed' ? 'Plan marked as completed.' : 'Plan reopened.');
  }

  function closeSkillForm() {
    setSkillForm((previous) => ({ ...previous, open: false }));
  }

  function handleSkillSubmit(values) {
    if (skillForm.mode === 'edit' && skillForm.skill) {
      updateSkill(skillForm.skill.id, values);
      showToast(`Updated skill “${values.title}”.`);
    } else {
      createSkill(plan.id, values);
      showToast(`Added skill “${values.title}”.`);
    }
    closeSkillForm();
  }

  function handleTopicSubmit(values) {
    if (topicForm.mode === 'edit' && topicForm.topic) {
      updateTopic(topicForm.topic.id, values);
      showToast(`Updated topic “${values.title}”.`);
    } else if (topicForm.skillId) {
      createTopic(topicForm.skillId, values);
      showToast(`Added topic “${values.title}”.`);
    }
    setTopicForm((previous) => ({ ...previous, open: false }));
  }

  function handleResourceSubmit(values) {
    if (resourceForm.mode === 'edit' && resourceForm.resource) {
      updateResource(resourceForm.resource.id, values);
      showToast(`Updated resource “${values.title}”.`);
    } else {
      createResource(values);
      showToast(`Added resource “${values.title}”.`);
    }
    setResourceForm((previous) => ({ ...previous, open: false }));
  }

  function handleTaskSubmit(values) {
    createTask(values);
    showToast(`Created task “${values.title}”.`);
    setTaskForm({ open: false, prefill: null });
  }

  function openTaskForm(prefill) {
    setTaskForm({ open: true, prefill: { planId: plan.id, ...prefill } });
  }

  function handleConfirmDelete() {
    if (!deleteTarget) {
      return;
    }
    if (deleteTarget.type === 'plan') {
      const deletedTitle = plan.title;
      setDeleteTarget(null);
      deletePlan(plan.id);
      navigate('/learning', {
        state: { toast: { message: `Deleted plan “${deletedTitle}”.`, tone: 'success' } },
      });
      return;
    }
    if (deleteTarget.type === 'skill') {
      deleteSkill(deleteTarget.skill.id);
      showToast(`Deleted skill “${deleteTarget.skill.title}”.`);
    }
    if (deleteTarget.type === 'topic') {
      deleteTopic(deleteTarget.topic.id);
      showToast(`Deleted topic “${deleteTarget.topic.title}”.`);
    }
    if (deleteTarget.type === 'resource') {
      deleteResource(deleteTarget.resource.id);
      showToast(`Deleted resource “${deleteTarget.resource.title}”.`);
    }
    setDeleteTarget(null);
  }

  let deleteTitle = 'Delete?';
  let deleteMessage = null;
  if (deleteTarget?.type === 'plan') {
    deleteTitle = `Delete plan “${plan.title}”?`;
    deleteMessage = getPlanDeleteMessage(plan, skills, topics, resources, tasks);
  } else if (deleteTarget?.type === 'skill') {
    deleteTitle = `Delete skill “${deleteTarget.skill.title}”?`;
    deleteMessage = getSkillDeleteMessage(deleteTarget.skill, topics, resources, tasks);
  } else if (deleteTarget?.type === 'topic') {
    deleteTitle = `Delete topic “${deleteTarget.topic.title}”?`;
    deleteMessage = getTopicDeleteMessage(deleteTarget.topic, topics, resources, tasks);
  } else if (deleteTarget?.type === 'resource') {
    deleteTitle = `Delete resource “${deleteTarget.resource.title}”?`;
    deleteMessage =
      'This will permanently remove the resource. Your plan, skills, topics and activity history are kept.';
  }

  return (
    <>
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Link
          to="/learning"
          className="inline-flex min-h-10 items-center gap-1 self-start rounded-[var(--radius-sm)] text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:min-h-9"
        >
          <ChevronLeft size={16} strokeWidth={1.75} aria-hidden="true" />
          Back to My Learning
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => openTaskForm({})}>
            <Plus size={16} strokeWidth={2} aria-hidden="true" />
            Add Task
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setPlanFormOpen(true)}>
            Edit Plan
          </Button>
          <Button variant="secondary" size="sm" onClick={handleTogglePlanStatus}>
            {isCompleted ? 'Reopen Plan' : 'Mark Completed'}
          </Button>
          <Button
            variant="dangerGhost"
            size="sm"
            onClick={() => setDeleteTarget({ type: 'plan' })}
          >
            Delete Plan
          </Button>
        </div>
      </div>

      <section
        aria-labelledby="plan-title-heading"
        className="mb-6 rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-[var(--shadow-sm)] lg:p-6"
      >
        <div className="flex flex-wrap items-center gap-2">
          <CategoryPill>{plan.category}</CategoryPill>
          <StatusBadge
            tone={isCompleted ? 'success' : 'primary'}
            icon={isCompleted ? CheckCircle2 : Circle}
          >
            {isCompleted ? 'Completed' : 'Active'}
          </StatusBadge>
        </div>
        <h1
          id="plan-title-heading"
          className="mt-3 break-words text-2xl font-bold leading-[1.25] tracking-[-0.02em] text-fg lg:text-[28px]"
        >
          {plan.title}
        </h1>
        {plan.description ? (
          <p className="mt-2 text-sm leading-[1.5] text-fg-muted">{plan.description}</p>
        ) : null}
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-fg-muted">
          <span>Started: {plan.startDate}</span>
          <span aria-hidden="true">·</span>
          <span>{plan.targetDate ? `Target: ${plan.targetDate}` : 'No target date'}</span>
          <span aria-hidden="true">·</span>
          <span>
            {planSkills.length} {planSkills.length === 1 ? 'skill' : 'skills'}
          </span>
        </div>
        <div className="mt-4">
          <ProgressBar value={progress} size="md" label={`${plan.title} progress`} />
        </div>
      </section>

      <section aria-labelledby="skills-heading">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2
            id="skills-heading"
            className="text-lg font-semibold leading-[1.3] text-fg lg:text-xl"
          >
            Skills &amp; Topics
          </h2>
          <Button
            size="sm"
            onClick={() => setSkillForm({ open: true, mode: 'create', skill: null })}
          >
            <Plus size={16} strokeWidth={2} aria-hidden="true" />
            Add Skill
          </Button>
        </div>

        {planSkills.length === 0 ? (
          <div className="flex flex-col items-center rounded-[var(--radius-lg)] border border-dashed border-border-strong bg-surface px-6 py-8 text-center">
            <h3 className="text-base font-semibold leading-[1.4] text-fg">No skills added yet</h3>
            <p className="mt-1 max-w-sm text-sm leading-[1.5] text-fg-muted">
              Add a skill to start tracking your progress. You can break it into topics later.
            </p>
            <Button
              size="sm"
              className="mt-5"
              onClick={() => setSkillForm({ open: true, mode: 'create', skill: null })}
            >
              <Plus size={16} strokeWidth={2} aria-hidden="true" />
              Add First Skill
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {planSkills.map((skill) => {
              const skillTopics = topics
                .filter((topic) => topic.skillId === skill.id)
                .slice()
                .sort((a, b) => a.order - b.order);
              return (
                <SkillCard
                  key={skill.id}
                  skill={skill}
                  topics={skillTopics}
                  isExpanded={expandedSkillIds.has(skill.id)}
                  onToggleExpand={() => toggleExpanded(skill.id)}
                  onToggleComplete={() => toggleSkillComplete(skill.id)}
                  onAddTopic={() =>
                    setTopicForm({ open: true, mode: 'create', skillId: skill.id, topic: null })
                  }
                  onAddTask={() => openTaskForm({ skillId: skill.id })}
                  onAddTaskForTopic={(topic) =>
                    openTaskForm({ skillId: topic.skillId, topicId: topic.id })
                  }
                  onEditSkill={() =>
                    setSkillForm({ open: true, mode: 'edit', skill })
                  }
                  onDeleteSkill={() => setDeleteTarget({ type: 'skill', skill })}
                  onEditTopic={(topic) =>
                    setTopicForm({
                      open: true,
                      mode: 'edit',
                      skillId: topic.skillId,
                      topic,
                    })
                  }
                  onDeleteTopic={(topic) => setDeleteTarget({ type: 'topic', topic })}
                  onToggleTopic={(topicId) => toggleTopicComplete(topicId)}
                />
              );
            })}
          </div>
        )}
      </section>

      <PlanResourcesSection
        resources={planResources}
        skillsById={skillsById}
        topicsById={topicsById}
        onAdd={() =>
          setResourceForm({ open: true, mode: 'create', resource: null })
        }
        onEdit={(resource) =>
          setResourceForm({ open: true, mode: 'edit', resource })
        }
        onDelete={(resource) => setDeleteTarget({ type: 'resource', resource })}
        onToggle={(resourceId) => toggleResourceComplete(resourceId)}
      />

      <RecommendedResourcesSection plan={plan} recommendations={recommendations} />

      <PlanFormModal
        isOpen={planFormOpen}
        mode="edit"
        plan={plan}
        onClose={() => setPlanFormOpen(false)}
        onSubmit={handlePlanSubmit}
      />
      <SkillFormModal
        isOpen={skillForm.open}
        mode={skillForm.mode}
        skill={skillForm.skill}
        onClose={closeSkillForm}
        onSubmit={handleSkillSubmit}
      />
      <TopicFormModal
        isOpen={topicForm.open}
        mode={topicForm.mode}
        topic={topicForm.topic}
        onClose={() => setTopicForm((previous) => ({ ...previous, open: false }))}
        onSubmit={handleTopicSubmit}
      />
      <ResourceFormModal
        isOpen={resourceForm.open}
        mode={resourceForm.mode}
        resource={resourceForm.resource}
        planId={plan.id}
        planTitle={plan.title}
        onClose={() => setResourceForm((previous) => ({ ...previous, open: false }))}
        onSubmit={handleResourceSubmit}
      />
      <TaskFormModal
        isOpen={taskForm.open}
        mode="create"
        prefill={taskForm.prefill}
        onClose={() => setTaskForm({ open: false, prefill: null })}
        onSubmit={handleTaskSubmit}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title={deleteTitle}
        confirmLabel="Delete"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      >
        {deleteMessage}
      </ConfirmDialog>

      <Toast toast={activeToast} onDismiss={handleDismissToast} />
    </>
  );
}
