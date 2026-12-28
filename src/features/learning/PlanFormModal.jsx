/* Create/edit plan form inside the shared Modal.
   The inner form component mounts only while the modal is open, so its state
   starts fresh for each open. Validation uses the shared Zod schemas. */

import { useRef, useState } from 'react';
import { Button } from '../../components/Button.jsx';
import { DateInput } from '../../components/DateInput.jsx';
import { Modal } from '../../components/Modal.jsx';
import { SelectInput } from '../../components/SelectInput.jsx';
import { TextAreaInput } from '../../components/TextAreaInput.jsx';
import { TextInput } from '../../components/TextInput.jsx';
import { getTodayString } from '../../lib/dates.js';
import { validateForm } from '../../lib/validation.js';
import { planCreateInputSchema, planFieldsSchema } from '../../storage/schema.js';

function initialValues(plan) {
  if (plan) {
    return {
      title: plan.title,
      description: plan.description,
      category: plan.category,
      startDate: plan.startDate,
      targetDate: plan.targetDate ?? '',
      status: plan.status,
    };
  }
  return {
    title: '',
    description: '',
    category: '',
    startDate: getTodayString(),
    targetDate: '',
    status: 'active',
  };
}

function PlanFormFields({ mode, plan, onSubmit, titleRef }) {
  const [values, setValues] = useState(() => initialValues(plan));
  const [errors, setErrors] = useState({});

  function setField(field, value) {
    setValues((previous) => ({ ...previous, [field]: value }));
    if (errors[field]) {
      setErrors((previous) => ({ ...previous, [field]: undefined }));
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const schema = mode === 'edit' ? planFieldsSchema : planCreateInputSchema;
    const candidate = mode === 'edit' ? { ...plan, ...values } : values;
    const result = validateForm(schema, candidate);
    if (!result.success) {
      setErrors(result.errors);
      return;
    }

    if (mode === 'edit') {
      onSubmit({
        title: result.data.title,
        description: result.data.description,
        category: result.data.category,
        startDate: result.data.startDate,
        targetDate: result.data.targetDate,
        status: result.data.status,
      });
    } else {
      onSubmit({
        title: result.data.title,
        description: result.data.description,
        category: result.data.category,
        startDate: result.data.startDate,
        targetDate: result.data.targetDate,
      });
    }
  }

  return (
    <form id="plan-form" noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
      <TextInput
        id="plan-title"
        label="Title"
        required
        inputRef={titleRef}
        value={values.title}
        onChange={(value) => setField('title', value)}
        error={errors.title}
      />
      <TextAreaInput
        id="plan-description"
        label="Description"
        rows={3}
        value={values.description}
        onChange={(value) => setField('description', value)}
        error={errors.description}
        placeholder="What do you want to learn?"
      />
      <TextInput
        id="plan-category"
        label="Category"
        required
        value={values.category}
        onChange={(value) => setField('category', value)}
        error={errors.category}
        placeholder="e.g. Frontend, Backend, Design"
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <DateInput
          id="plan-start-date"
          label="Start date"
          required
          value={values.startDate}
          onChange={(value) => setField('startDate', value)}
          error={errors.startDate}
        />
        <DateInput
          id="plan-target-date"
          label="Target date"
          value={values.targetDate}
          onChange={(value) => setField('targetDate', value)}
          error={errors.targetDate}
          hint="Optional"
        />
      </div>
      {mode === 'edit' ? (
        <SelectInput
          id="plan-status"
          label="Status"
          value={values.status}
          onChange={(value) => setField('status', value)}
          error={errors.status}
          options={[
            { value: 'active', label: 'Active' },
            { value: 'completed', label: 'Completed' },
          ]}
        />
      ) : null}
    </form>
  );
}

export function PlanFormModal({ isOpen, mode = 'create', plan = null, onClose, onSubmit }) {
  const isEdit = mode === 'edit';
  const titleRef = useRef(null);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? 'Edit learning plan' : 'New learning plan'}
      initialFocusRef={titleRef}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="plan-form">
            {isEdit ? 'Save changes' : 'Create plan'}
          </Button>
        </>
      }
    >
      <PlanFormFields mode={mode} plan={plan} onSubmit={onSubmit} titleRef={titleRef} />
    </Modal>
  );
}
