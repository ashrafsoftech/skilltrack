/* Create/edit topic form inside the shared Modal. */

import { useRef, useState } from 'react';
import { Button } from '../../components/Button.jsx';
import { Modal } from '../../components/Modal.jsx';
import { TextInput } from '../../components/TextInput.jsx';
import { validateForm } from '../../lib/validation.js';
import { topicInputSchema } from '../../storage/schema.js';

function TopicFormFields({ topic, onSubmit, titleRef }) {
  const [title, setTitle] = useState(topic?.title ?? '');
  const [errors, setErrors] = useState({});

  function handleSubmit(event) {
    event.preventDefault();
    const result = validateForm(topicInputSchema, { title });
    if (!result.success) {
      setErrors(result.errors);
      return;
    }
    onSubmit({ title: result.data.title });
  }

  return (
    <form id="topic-form" noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
      <TextInput
        id="topic-title"
        label="Topic title"
        required
        inputRef={titleRef}
        value={title}
        onChange={(value) => {
          setTitle(value);
          if (errors.title) {
            setErrors({});
          }
        }}
        error={errors.title}
        placeholder="e.g. Functions and scope"
      />
    </form>
  );
}

export function TopicFormModal({ isOpen, mode = 'create', topic = null, onClose, onSubmit }) {
  const isEdit = mode === 'edit';
  const titleRef = useRef(null);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? 'Edit topic' : 'Add topic'}
      maxWidthClass="max-w-[400px]"
      initialFocusRef={titleRef}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="topic-form">
            {isEdit ? 'Save changes' : 'Add topic'}
          </Button>
        </>
      }
    >
      <TopicFormFields topic={topic} onSubmit={onSubmit} titleRef={titleRef} />
    </Modal>
  );
}
