/* Shared task create/edit dialog (used on /tasks and by the Learning Details
   Add Task entry point). Validates with the shared task schema and link rules. */

import { useRef, useState } from 'react';
import { Button } from '../../components/Button.jsx';
import { DateInput } from '../../components/DateInput.jsx';
import { Modal } from '../../components/Modal.jsx';
import { SelectInput } from '../../components/SelectInput.jsx';
import { TextAreaInput } from '../../components/TextAreaInput.jsx';
import { TextInput } from '../../components/TextInput.jsx';
import { getLinkOwnershipErrors } from '../../lib/linkValidation.js';
import { validateForm } from '../../lib/validation.js';
import { taskInputSchema } from '../../storage/schema.js';
import { useAppStore } from '../../store/useAppStore.js';

function initialValues(task, prefill) {
  if (task) {
    return {
      title: task.title,
      description: task.description ?? '',
      dueDate: task.dueDate ?? '',
      priority: task.priority ?? 'medium',
      planId: task.planId ?? '',
      skillId: task.skillId ?? '',
      topicId: task.topicId ?? '',
      projectId: task.projectId ?? '',
    };
  }
  return {
    title: '',
    description: '',
    dueDate: '',
    priority: 'medium',
    planId: prefill?.planId ?? '',
    skillId: prefill?.skillId ?? '',
    topicId: prefill?.topicId ?? '',
    projectId: prefill?.projectId ?? '',
  };
}

function TaskFormFields({ task, prefill, onSubmit, titleRef }) {
  const plans = useAppStore((state) => state.data.plans);
  const skills = useAppStore((state) => state.data.skills);
  const topics = useAppStore((state) => state.data.topics);
  const projects = useAppStore((state) => state.data.projects);
  const data = useAppStore((state) => state.data);

  const [values, setValues] = useState(() => initialValues(task, prefill));
  const [errors, setErrors] = useState({});

  const planOptions = [
    { value: '', label: 'None' },
    ...plans.map((plan) => ({ value: plan.id, label: plan.title })),
  ];
  const skillOptions = [
    { value: '', label: 'None' },
    ...skills
      .filter((skill) => skill.planId === values.planId)
      .map((skill) => ({ value: skill.id, label: skill.title })),
  ];
  const topicOptions = [
    { value: '', label: 'None' },
    ...topics
      .filter((topic) => topic.skillId === values.skillId)
      .map((topic) => ({ value: topic.id, label: topic.title })),
  ];
  const projectOptions = [
    { value: '', label: 'None' },
    ...projects
      .slice()
      .sort((a, b) => a.title.localeCompare(b.title))
      .map((project) => ({ value: project.id, label: project.title })),
  ];

  function setField(field, value) {
    setValues((previous) => {
      const next = { ...previous, [field]: value };
      if (field === 'planId') {
        next.skillId = '';
        next.topicId = '';
      }
      if (field === 'skillId') {
        next.topicId = '';
      }
      return next;
    });
    if (errors[field]) {
      setErrors((previous) => ({ ...previous, [field]: undefined }));
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const result = validateForm(taskInputSchema, {
      ...values,
      planId: values.planId || null,
      skillId: values.skillId || null,
      topicId: values.topicId || null,
      projectId: values.projectId || null,
    });
    if (!result.success) {
      setErrors(result.errors);
      return;
    }
    const ownershipErrors = getLinkOwnershipErrors(data, result.data);
    if (Object.keys(ownershipErrors).length > 0) {
      setErrors(ownershipErrors);
      return;
    }
    onSubmit({
      title: result.data.title,
      description: result.data.description,
      dueDate: result.data.dueDate,
      priority: result.data.priority,
      planId: result.data.planId,
      skillId: result.data.skillId,
      topicId: result.data.topicId,
      projectId: result.data.projectId,
    });
  }

  return (
    <form id="task-form" noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
      <TextInput
        id="task-title"
        label="Title"
        required
        inputRef={titleRef}
        value={values.title}
        onChange={(value) => setField('title', value)}
        error={errors.title}
      />
      <TextAreaInput
        id="task-description"
        label="Description"
        rows={3}
        value={values.description}
        onChange={(value) => setField('description', value)}
        error={errors.description}
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SelectInput
          id="task-priority"
          label="Priority"
          value={values.priority}
          onChange={(value) => setField('priority', value)}
          error={errors.priority}
          options={[
            { value: 'low', label: 'Low' },
            { value: 'medium', label: 'Medium' },
            { value: 'high', label: 'High' },
          ]}
        />
        <DateInput
          id="task-due-date"
          label="Due date"
          value={values.dueDate}
          onChange={(value) => setField('dueDate', value)}
          error={errors.dueDate}
          hint="Optional"
        />
      </div>

      <fieldset className="rounded-[var(--radius-md)] bg-surface-muted p-3">
        <legend className="px-1 text-xs font-medium text-fg-muted">
          Link to learning (optional)
        </legend>
        <div className="mt-1 flex flex-col gap-3">
          <SelectInput
            id="task-plan"
            label="Learning plan"
            value={values.planId}
            onChange={(value) => setField('planId', value)}
            error={errors.planId}
            options={planOptions}
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <SelectInput
              id="task-skill"
              label="Skill"
              value={values.skillId}
              onChange={(value) => setField('skillId', value)}
              error={errors.skillId}
              options={skillOptions}
            />
            <SelectInput
              id="task-topic"
              label="Topic"
              value={values.topicId}
              onChange={(value) => setField('topicId', value)}
              error={errors.topicId}
              options={topicOptions}
            />
          </div>
        </div>
      </fieldset>
      <SelectInput
        id="task-project"
        label="Project"
        value={values.projectId}
        onChange={(value) => setField('projectId', value)}
        error={errors.projectId}
        options={projectOptions}
        hint="Optional"
      />
    </form>
  );
}

export function TaskFormModal({
  isOpen,
  mode = 'create',
  task = null,
  prefill = null,
  onClose,
  onSubmit,
}) {
  const isEdit = mode === 'edit';
  const titleRef = useRef(null);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? 'Edit Task' : 'New Task'}
      maxWidthClass="max-w-[520px]"
      initialFocusRef={titleRef}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="task-form">
            {isEdit ? 'Save Task' : 'Create Task'}
          </Button>
        </>
      }
    >
      <TaskFormFields task={task} prefill={prefill} onSubmit={onSubmit} titleRef={titleRef} />
    </Modal>
  );
}
