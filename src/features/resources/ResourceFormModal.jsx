/* Create/edit resource dialog for Learning Details.
   The plan is fixed to the current plan; the resource can optionally be linked
   to one of its skills and one of that skill's topics. */

import { useRef, useState } from 'react';
import { Button } from '../../components/Button.jsx';
import { Modal } from '../../components/Modal.jsx';
import { SelectInput } from '../../components/SelectInput.jsx';
import { TextAreaInput } from '../../components/TextAreaInput.jsx';
import { TextInput } from '../../components/TextInput.jsx';
import { getLinkOwnershipErrors } from '../../lib/linkValidation.js';
import { validateForm } from '../../lib/validation.js';
import { resourceInputSchema } from '../../storage/schema.js';
import { useAppStore } from '../../store/useAppStore.js';
import { RESOURCE_TYPE_OPTIONS } from './resourceHelpers.js';

function initialValues(resource) {
  if (resource) {
    return {
      title: resource.title,
      type: resource.type,
      url: resource.url ?? '',
      description: resource.description ?? '',
      skillId: resource.skillId ?? '',
      topicId: resource.topicId ?? '',
    };
  }
  return {
    title: '',
    type: 'article',
    url: '',
    description: '',
    skillId: '',
    topicId: '',
  };
}

function ResourceFormFields({ resource, planId, planTitle, onSubmit, titleRef }) {
  const skills = useAppStore((state) => state.data.skills);
  const topics = useAppStore((state) => state.data.topics);
  const data = useAppStore((state) => state.data);
  const [values, setValues] = useState(() => initialValues(resource));
  const [errors, setErrors] = useState({});

  const planSkills = skills.filter((skill) => skill.planId === planId);
  const skillOptions = [
    { value: '', label: 'None' },
    ...planSkills.map((skill) => ({ value: skill.id, label: skill.title })),
  ];
  const topicOptions = [
    { value: '', label: 'None' },
    ...topics
      .filter((topic) => topic.skillId === values.skillId)
      .map((topic) => ({ value: topic.id, label: topic.title })),
  ];

  function setField(field, value) {
    setValues((previous) => {
      const next = { ...previous, [field]: value };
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
    const candidate = {
      ...values,
      planId,
      skillId: values.skillId || null,
      topicId: values.topicId || null,
    };
    const result = validateForm(resourceInputSchema, candidate);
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
      type: result.data.type,
      url: result.data.url,
      description: result.data.description,
      planId: result.data.planId,
      skillId: result.data.skillId,
      topicId: result.data.topicId,
    });
  }

  return (
    <form id="resource-form" noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
      <p className="rounded-[var(--radius-md)] bg-surface-muted px-3 py-2 text-sm text-fg-muted">
        Plan: <span className="font-medium text-fg">{planTitle}</span>
      </p>
      <TextInput
        id="resource-title"
        label="Title"
        required
        inputRef={titleRef}
        value={values.title}
        onChange={(value) => setField('title', value)}
        error={errors.title}
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SelectInput
          id="resource-type"
          label="Type"
          value={values.type}
          onChange={(value) => setField('type', value)}
          error={errors.type}
          options={RESOURCE_TYPE_OPTIONS}
        />
        <TextInput
          id="resource-url"
          label="URL"
          type="url"
          value={values.url}
          onChange={(value) => setField('url', value)}
          error={errors.url}
          hint={values.type === 'note' ? 'Optional for notes' : 'Required except for notes'}
          placeholder="https://"
        />
      </div>
      <TextAreaInput
        id="resource-description"
        label="Description"
        rows={3}
        value={values.description}
        onChange={(value) => setField('description', value)}
        error={errors.description}
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SelectInput
          id="resource-skill"
          label="Skill"
          value={values.skillId}
          onChange={(value) => setField('skillId', value)}
          error={errors.skillId}
          options={skillOptions}
        />
        <SelectInput
          id="resource-topic"
          label="Topic"
          value={values.topicId}
          onChange={(value) => setField('topicId', value)}
          error={errors.topicId}
          options={topicOptions}
        />
      </div>
    </form>
  );
}

export function ResourceFormModal({
  isOpen,
  mode = 'create',
  resource = null,
  planId,
  planTitle,
  onClose,
  onSubmit,
}) {
  const isEdit = mode === 'edit';
  const titleRef = useRef(null);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? 'Edit Resource' : 'Add Resource'}
      maxWidthClass="max-w-[500px]"
      initialFocusRef={titleRef}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="resource-form">
            {isEdit ? 'Save Resource' : 'Add Resource'}
          </Button>
        </>
      }
    >
      <ResourceFormFields
        resource={resource}
        planId={planId}
        planTitle={planTitle}
        onSubmit={onSubmit}
        titleRef={titleRef}
      />
    </Modal>
  );
}
