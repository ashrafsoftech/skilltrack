/* Storage notices shown directly below the top bar when a storage condition
   is active (DESIGN.md sections 2.3 and 7).
   - newer-version and unavailable: persistent warnings, no dismiss.
   - recovered: dismissible danger notice after unreadable data was backed up.
   - save-failed: persistent warning; clears after a later successful save.
   Every notice pairs colour with an icon and explicit text. */

import { AlertCircle, AlertTriangle, X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore.js';

const NOTICES = {
  'newer-version': {
    tone: 'warning',
    Icon: AlertTriangle,
    title: 'Newer data found — saving is paused',
    message:
      'This browser holds SkillTrack data saved by a newer version. It was left untouched. Changes you make will not be saved and will be lost when you reload.',
  },
  unavailable: {
    tone: 'warning',
    Icon: AlertTriangle,
    title: 'Browser storage is unavailable — saving is paused',
    message:
      'SkillTrack could not access browser storage. You can explore, but changes will not be saved this session.',
  },
  recovered: {
    tone: 'danger',
    Icon: AlertCircle,
    title: 'Saved data could not be read',
    message:
      'SkillTrack started with an empty workspace. The unreadable data was backed up in this browser before anything new is saved.',
    dismissible: true,
  },
  'save-failed': {
    tone: 'warning',
    Icon: AlertTriangle,
    title: 'Changes are not being saved',
    message:
      'Saving to this browser failed. Your changes are kept in memory and may be lost when you reload.',
  },
};

const TONE_CLASSES = {
  warning: 'border-warning bg-warning-subtle text-warning',
  danger: 'border-danger bg-danger-subtle text-danger',
};

export function StorageNotice() {
  const storageStatus = useAppStore((state) => state.storageStatus);
  const dismissed = useAppStore((state) => state.storageNoticeDismissed);
  const dismissNotice = useAppStore((state) => state.dismissStorageNotice);

  const notice = NOTICES[storageStatus];
  if (!notice || (notice.dismissible && dismissed)) {
    return null;
  }

  const { Icon } = notice;

  return (
    <div className="mx-auto w-full max-w-[1184px] px-4 lg:px-8">
      <div
        role="status"
        className={`mt-4 flex items-start gap-3 rounded-[var(--radius-lg)] border px-4 py-3 lg:mt-6 ${TONE_CLASSES[notice.tone]}`}
      >
        <Icon size={18} strokeWidth={1.75} className="mt-0.5 shrink-0" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold leading-5">{notice.title}</p>
          <p className="mt-0.5 text-sm leading-5">{notice.message}</p>
        </div>
        {notice.dismissible ? (
          <button
            type="button"
            onClick={dismissNotice}
            aria-label="Dismiss notice"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger"
          >
            <X size={18} strokeWidth={1.75} aria-hidden="true" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
