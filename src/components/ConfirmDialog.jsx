/* Confirmation dialog built on Modal, used for every destructive delete.
   The body states what will be removed and what will be kept. Cancel is first
   and receives initial focus; the confirm button uses the danger style. */

import { useRef } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from './Button.jsx';
import { Modal } from './Modal.jsx';

export function ConfirmDialog({
  isOpen,
  title,
  children,
  confirmLabel = 'Delete',
  onConfirm,
  onCancel,
}) {
  const cancelRef = useRef(null);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onCancel}
      title={title}
      maxWidthClass="max-w-[400px]"
      initialFocusRef={cancelRef}
      footer={
        <>
          <Button ref={cancelRef} variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button variant="danger" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-danger-subtle text-danger">
          <AlertTriangle size={20} strokeWidth={1.75} aria-hidden="true" />
        </span>
        <div className="text-sm leading-[1.5] text-fg-muted">{children}</div>
      </div>
    </Modal>
  );
}
