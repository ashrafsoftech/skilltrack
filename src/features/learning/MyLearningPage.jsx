/* My Learning page: list, filter, create, edit and delete learning plans. */

import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { BookOpen, Plus } from 'lucide-react';
import { Button } from '../../components/Button.jsx';
import { ButtonLink } from '../../components/ButtonLink.jsx';
import { ConfirmDialog } from '../../components/ConfirmDialog.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { Toast } from '../../components/Toast.jsx';
import { useToast } from '../../components/useToast.js';
import { useAppStore } from '../../store/useAppStore.js';
import { getPlanDeleteMessage } from './deleteMessages.js';
import { PlanCard } from './PlanCard.jsx';
import { PlanFormModal } from './PlanFormModal.jsx';

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
];

export function MyLearningPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const plans = useAppStore((state) => state.data.plans);
  const skills = useAppStore((state) => state.data.skills);
  const topics = useAppStore((state) => state.data.topics);
  const createPlan = useAppStore((state) => state.createPlan);
  const updatePlan = useAppStore((state) => state.updatePlan);
  const deletePlan = useAppStore((state) => state.deletePlan);

  const [filter, setFilter] = useState('all');
  const [planForm, setPlanForm] = useState({ open: false, mode: 'create', plan: null });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const { toast: localToast, showToast, dismiss } = useToast();

  // A toast can arrive from Learning Details after deleting a plan there.
  const routeToast = location.state?.toast ?? null;
  const activeToast = localToast ?? routeToast;

  function handleDismissToast() {
    if (localToast) {
      dismiss();
    } else if (routeToast) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }

  const filteredPlans = plans.filter((plan) => filter === 'all' || plan.status === filter);

  function openCreateForm() {
    setPlanForm({ open: true, mode: 'create', plan: null });
  }

  function openEditForm(plan) {
    setPlanForm({ open: true, mode: 'edit', plan });
  }

  function closePlanForm() {
    setPlanForm((previous) => ({ ...previous, open: false }));
  }

  function handlePlanSubmit(values) {
    if (planForm.mode === 'edit' && planForm.plan) {
      updatePlan(planForm.plan.id, values);
      showToast(`Updated plan “${values.title}”.`);
    } else {
      createPlan(values);
      showToast(`Created plan “${values.title}”.`);
    }
    closePlanForm();
  }

  function handleConfirmDelete() {
    if (!deleteTarget) {
      return;
    }
    deletePlan(deleteTarget.id);
    showToast(`Deleted plan “${deleteTarget.title}”.`);
    setDeleteTarget(null);
  }

  return (
    <>
      <PageHeader
        title="My Learning"
        subtitle="Manage your active learning plans and track topic progress."
        actions={
          <>
            <Button onClick={openCreateForm} className="w-full justify-center lg:w-auto">
              <Plus size={16} strokeWidth={2} aria-hidden="true" />
              New Learning Plan
            </Button>
            <ButtonLink
              to="/roadmaps"
              variant="secondary"
              className="w-full justify-center lg:w-auto"
            >
              Explore Roadmaps
            </ButtonLink>
          </>
        }
      />

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="group"
          aria-label="Filter learning plans by status"
          className="inline-flex w-full rounded-[var(--radius-md)] border border-border bg-surface p-1 sm:w-auto"
        >
          {FILTERS.map((option) => {
            const isActive = filter === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={isActive}
                onClick={() => setFilter(option.value)}
                className={`h-10 flex-1 rounded-[var(--radius-sm)] px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:flex-none lg:h-8 ${
                  isActive
                    ? 'bg-primary-subtle text-primary'
                    : 'text-fg-muted hover:bg-surface-muted hover:text-fg'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
        <p className="text-sm text-fg-muted">
          Showing {filteredPlans.length} of {plans.length}{' '}
          {plans.length === 1 ? 'plan' : 'plans'}
        </p>
      </div>

      {plans.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No learning plans yet"
          description="Create a plan from scratch or start from a recommended roadmap."
        >
          <Button onClick={openCreateForm}>
            <Plus size={16} strokeWidth={2} aria-hidden="true" />
            Create Plan
          </Button>
          <ButtonLink to="/roadmaps" variant="secondary">
            Explore Roadmaps
          </ButtonLink>
        </EmptyState>
      ) : filteredPlans.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title={`No ${filter} plans`}
          description={
            filter === 'completed'
              ? 'Plans you mark as completed will appear here.'
              : 'There are no active plans right now.'
          }
        >
          <Button variant="secondary" onClick={() => setFilter('all')}>
            Show all plans
          </Button>
        </EmptyState>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:gap-5 xl:grid-cols-3">
          {filteredPlans.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              skills={skills}
              topics={topics}
              onEdit={openEditForm}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      )}

      <PlanFormModal
        isOpen={planForm.open}
        mode={planForm.mode}
        plan={planForm.plan}
        onClose={closePlanForm}
        onSubmit={handlePlanSubmit}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title={deleteTarget ? `Delete plan “${deleteTarget.title}”?` : 'Delete plan?'}
        confirmLabel="Delete"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      >
        {deleteTarget ? getPlanDeleteMessage(deleteTarget, skills, topics) : null}
      </ConfirmDialog>

      <Toast toast={activeToast} onDismiss={handleDismissToast} />
    </>
  );
}
