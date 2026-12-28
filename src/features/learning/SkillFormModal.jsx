/* Create/edit skill form inside the shared Modal. */

import { useRef, useState } from 'react';
import { Button } from '../../components/Button.jsx';
import { DateInput } from '../../components/DateInput.jsx';
import { Modal } from '../../components/Modal.jsx';
import { TextAreaInput } from '../../components/TextAreaInput.jsx';
import { TextInput } from '../../components/TextInput.jsx';
import { validateForm } from '../../lib/validation.js';
import { skillCreateInputSchema, skillEditableFieldsSchema } from '../../storage/schema.js';

function initialValues(skill) {
  return {
    title: skill?.title ?? '',
    description: skill?.description ?? '',
    targetDate: skill?.targetDate ?? '',
  };
}

function SkillFormFields({ mode, skill, onSubmit, titleRef }) {
  const [values, setValues] = useState(() => initialValues(skill));
  const [errors, setErrors] = useState({});

  function setField(field, value) {
    setValues((previous) => ({ ...previous, [field]: value }));
    if (errors[field]) {
      setErrors((previous) => ({ ...previous, [field]: undefined }));
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const schema = mode === 'edit' ? skillEditableFieldsSchema : skillCreateInputSchema;
    const candidate = mode === 'edit' ? { ...skill, ...values } : values;
    const result = validateForm(schema, candidate);
    if (!result.success) {
      setErrors(result.errors);
      return;
    }
    onSubmit({
      title: result.data.title,
      description: result.data.description,
      targetDate: result.data.targetDate,
    });
  }

  return (
    <form id="skill-form" noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
      <TextInput
        id="skill-title"
        label="Skill title"
        required
        inputRef={titleRef}
        value={values.title}
        onChange={(value) => setField('title', value)}
        error={errors.title}
        placeholder="e.g. JavaScript Fundamentals"
      />
      <TextAreaInput
        id="skill-description"
        label="Description"
        rows={3}
        value={values.description}
        onChange={(value) => setField('description', value)}
        error={errors.description}
      />
      <DateInput
        id="skill-target-date"
        label="Target date"
        value={values.targetDate}
        onChange={(value) => setField('targetDate', value)}
        error={errors.targetDate}
        hint="Optional"
      />
    </form>
  );
}

export function SkillFormModal({ isOpen, mode = 'create', skill = null, onClose, onSubmit }) {
  const isEdit = mode === 'edit';
  const titleRef = useRef(null);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? 'Edit skill' : 'Add skill'}
      initialFocusRef={titleRef}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="skill-form">
            {isEdit ? 'Save changes' : 'Add skill'}
          </Button>
        </>
      }
    >
      <SkillFormFields mode={mode} skill={skill} onSubmit={onSubmit} titleRef={titleRef} />
    </Modal>
  );
}
