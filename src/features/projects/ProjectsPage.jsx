/* My Projects page (/projects): project cards, create/edit/delete dialogs and
   honest empty state (Phase 3 DESIGN.md section 2A). */

import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { FolderKanban, Plus } from 'lucide-react';
import { Button } from '../../components/Button.jsx';
import { ConfirmDialog } from '../../components/ConfirmDialog.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { Toast } from '../../components/Toast.jsx';
import { useToast } from '../../components/useToast.js';
import { useAppStore } from '../../store/useAppStore.js';
import { getProjectDeleteMessage } from './deleteMessages.js';
import { ProjectCard } from './ProjectCard.jsx';
import { ProjectFormModal } from './ProjectFormModal.jsx';

export function ProjectsPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const projects = useAppStore((state) => state.data.projects);
  const tasks = useAppStore((state) => state.data.tasks);
  const createProject = useAppStore((state) => state.createProject);
  const updateProject = useAppStore((state) => state.updateProject);
  const deleteProject = useAppStore((state) => state.deleteProject);

  const [projectForm, setProjectForm] = useState({ open: false, mode: 'create', project: null });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const { toast: localToast, showToast, dismiss } = useToast();

  // A toast can arrive from Project page after deleting a project there.
  const routeToast = location.state?.toast ?? null;
  const activeToast = localToast ?? routeToast;

  function handleDismissToast() {
    if (localToast) {
      dismiss();
    } else if (routeToast) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }

  function openCreateForm() {
    setProjectForm({ open: true, mode: 'create', project: null });
  }

  function openEditForm(project) {
    setProjectForm({ open: true, mode: 'edit', project });
  }

  function closeProjectForm() {
    setProjectForm((previous) => ({ ...previous, open: false }));
  }

  function handleProjectSubmit(values) {
    if (projectForm.mode === 'edit' && projectForm.project) {
      updateProject(projectForm.project.id, values);
      showToast(`Updated project “${values.title}”.`);
    } else {
      createProject(values);
      showToast(`Created project “${values.title}”.`);
    }
    closeProjectForm();
  }

  function handleConfirmDelete() {
    if (!deleteTarget) {
      return;
    }
    deleteProject(deleteTarget.id);
    showToast(`Deleted project “${deleteTarget.title}”.`);
    setDeleteTarget(null);
  }

  return (
    <>
      <PageHeader
        title="My Projects"
        subtitle="Track your personal builds, tech stacks, and task-linked progress."
        actions={
          <Button className="w-full justify-center lg:w-auto" onClick={openCreateForm}>
            <Plus size={16} strokeWidth={2} aria-hidden="true" />
            New Project
          </Button>
        }
      />

      {projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects yet"
          description="Create a project to organize your builds, stack, and linked tasks."
        >
          <Button onClick={openCreateForm}>
            <Plus size={16} strokeWidth={2} aria-hidden="true" />
            New Project
          </Button>
        </EmptyState>
      ) : (
        <div className="projects-grid grid gap-3.5 md:gap-5">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              tasks={tasks}
              onEdit={openEditForm}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      )}

      <ProjectFormModal
        isOpen={projectForm.open}
        mode={projectForm.mode}
        project={projectForm.project}
        onClose={closeProjectForm}
        onSubmit={handleProjectSubmit}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete project?"
        confirmLabel="Delete Project"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      >
        {deleteTarget ? getProjectDeleteMessage(deleteTarget, tasks) : null}
      </ConfirmDialog>

      <Toast toast={activeToast} onDismiss={handleDismissToast} />
    </>
  );
}
