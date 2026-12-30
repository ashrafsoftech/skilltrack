/* Editable weekly learning goal section on Settings (Phase 4 P4-D5/D6/D7).
   Uses the existing form validation and store action so form and persisted data
   agree; target 0 is valid and means "no weekly target set". */

import { useState } from 'react';
import { Button } from '../../components/Button.jsx';
import { FormField } from '../../components/FormField.jsx';
import { Toast } from '../../components/Toast.jsx';
import { useToast } from '../../components/useToast.js';
import { describedBy, fieldControlClasses } from '../../components/formStyles.js';
import { validateForm } from '../../lib/validation.js';
import { weeklyGoalInputSchema } from '../../storage/schema.js';
import { useAppStore } from '../../store/useAppStore.js';

const HELPER_TEXT =
  'Counts completed learning tasks from Monday through Sunday (local date, up to today). Future-dated tasks, project-only tasks, skills, and topics do not count. Set to 0 for no weekly target.';

export function WeeklyGoalSection() {
  const target = useAppStore((state) => state.data.settings.weeklyGoal.target);
  const setWeeklyGoal = useAppStore((state) => state.setWeeklyGoal);
  const [value, setValue] = useState(String(target));
  const [error, setError] = useState(null);
  const { toast, showToast, dismiss } = useToast();

  function handleSubmit(event) {
    event.preventDefault();
    const result = validateForm(weeklyGoalInputSchema, { target: value });
    if (!result.success) {
      setError(result.errors.target ?? 'Enter a whole number from 0 to 99.');
      return;
    }

    setWeeklyGoal(result.data.target);
    setValue(String(result.data.target));
    setError(null);
    showToast('Weekly goal saved.');
  }

  return (
    <>
      <section
        aria-labelledby="weekly-goal-heading"
        className="rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-[var(--shadow-sm)] lg:p-6"
      >
        <h2 id="weekly-goal-heading" className="text-base font-semibold leading-[1.4] text-fg">
          Weekly learning goal
        </h2>
        <form noValidate onSubmit={handleSubmit} className="mt-3 flex flex-col gap-4">
          <FormField
            id="weekly-goal-target"
            label="Weekly target (learning tasks)"
            error={error}
            hint={HELPER_TEXT}
          >
            <input
              id="weekly-goal-target"
              type="number"
              min={0}
              max={99}
              step={1}
              value={value}
              onChange={(event) => {
                setValue(event.target.value);
                if (error) {
                  setError(null);
                }
              }}
              aria-describedby={describedBy('weekly-goal-target', error, HELPER_TEXT)}
              className={`${fieldControlClasses(Boolean(error))} h-11 w-full max-w-[160px] lg:h-10 lg:max-w-[120px]`}
            />
          </FormField>
          <div>
            <Button type="submit" className="w-full sm:w-auto">
              Save goal
            </Button>
          </div>
        </form>
      </section>
      <Toast toast={toast} onDismiss={dismiss} />
    </>
  );
}
