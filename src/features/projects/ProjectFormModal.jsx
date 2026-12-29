/* Create/edit project dialog (Phase 3 DESIGN.md section 7D).
   The inner form mounts only while the modal is open, so state starts fresh on
   each open. Validation uses the shared Zod projectInputSchema. */

import { useRef, useState } from 'react';
import { Button } from '../../components/Button.jsx';
import { DateInput } from '../../components/DateInput.jsx';
import { Modal } from '../../components/Modal.jsx';
import { SelectInput } from '../../components/SelectInput.jsx';
import { TextAreaInput } from '../../components/TextAreaInput.jsx';
import { TextInput } from '../../components/TextInput.jsx';
import { getTodayString } from '../../lib/dates.js';
import { validateForm } from '../../lib/validation.js';
import { projectInputSchema } from '../../storage/schema.js';
import { PROJECT_STATUS_OPTIONS } from './projectHelpers.js';

function initialValues(project) {
  if (project) {
    return {
      title: project.title,
      description: project.description ?? '',
      startDate: project.startDate,
      targetDate: project.targetDate ?? '',
      status: project.status,
      technologies: (project.technologies ?? []).join(', '),
      repoUrl: project.repoUrl ?? '',
      liveUrl: project.liveUrl ?? '',
    };
  }
  return {
    title: '',
    description: '',
    startDate: getTodayString(),
    targetDate: '',
    status: 'planned',
    technologies: '',
    repoUrl: '',
    liveUrl: '',
  };
}

function ProjectFormFields({ project, onSubmit, titleRef }) {
  const [values, setValues] = useState(() => initialValues(project));
  const [errors, setErrors] = useState({});

  function setField(field, value) {
    setValues((previous) => ({ ...previous, [field]: value }));
    if (errors[field]) {
      setErrors((previous) => ({ ...previous, [field]: undefined }));
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const result = validateForm(projectInputSchema, values);
    if (!result.success) {
      setErrors(result.errors);
      return;
    }
    onSubmit({
      title: result.data.title,
      description: result.data.description,
      startDate: result.data.startDate,
      targetDate: result.data.targetDate,
      status: result.data.status,
      technologies: result.data.technologies,
      repoUrl: result.data.repoUrl,
      liveUrl: result.data.liveUrl,
    });
  }

  return (
    <form id="project-form" noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
      <TextInput
        id="project-title"
        label="Title"
        required
        inputRef={titleRef}
        value={values.title}
        onChange={(value) => setField('title', value)}
        error={errors.title}
        placeholder="e.g. Personal Portfolio v2"
      />
      <TextAreaInput
        id="project-description"
        label="Description"
        rows={3}
        value={values.description}
        onChange={(value) => setField('description', value)}
        error={errors.description}
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
        <DateInput
          id="project-start-date"
          label="Start date"
          required
          value={values.startDate}
          onChange={(value) => setField('startDate', value)}
          error={errors.startDate}
        />
        <DateInput
          id="project-target-date"
          label="Target date"
          value={values.targetDate}
          onChange={(value) => setField('targetDate', value)}
          error={errors.targetDate}
          hint="Optional; must be on or after start date"
        />
      </div>
      <SelectInput
        id="project-status"
        label="Status"
        value={values.status}
        onChange={(value) => setField('status', value)}
        error={errors.status}
        options={PROJECT_STATUS_OPTIONS}
      />
      <TextInput
        id="project-technologies"
        label="Technologies"
        value={values.technologies}
        onChange={(value) => setField('technologies', value)}
        error={errors.technologies}
        hint="Separate with commas. Duplicates are removed automatically."
        placeholder="React, TypeScript, Tailwind CSS"
      />
      <TextInput
        id="project-repo-url"
        label="Repository URL"
        value={values.repoUrl}
        onChange={(value) => setField('repoUrl', value)}
        error={errors.repoUrl}
        placeholder="https://github.com/..."
      />
      <TextInput
        id="project-live-url"
        label="Live URL"
        value={values.liveUrl}
        onChange={(value) => setField('liveUrl', value)}
        error={errors.liveUrl}
        placeholder="https://..."
      />
    </form>
  );
}

export function ProjectFormModal({ isOpen, mode = 'create', project = null, onClose, onSubmit }) {
  const isEdit = mode === 'edit';
  const titleRef = useRef(null);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? 'Edit Project' : 'Create Project'}
      maxWidthClass="max-w-[560px]"
      initialFocusRef={titleRef}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="project-form">
            {isEdit ? 'Save Changes' : 'Create Project'}
          </Button>
        </>
      }
    >
      <ProjectFormFields project={project} onSubmit={onSubmit} titleRef={titleRef} />
    </Modal>
  );
}
