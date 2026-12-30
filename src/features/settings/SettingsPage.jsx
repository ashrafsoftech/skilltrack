/* Profile & Settings page. Phase 0 provides the working theme selector and an
   honest placeholder for profile details, which belong to a later phase. */

import { UserRound } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader.jsx';
import { PlaceholderCard } from '../../components/PlaceholderCard.jsx';
import { ThemeSelector } from './ThemeSelector.jsx';
import { WeeklyGoalSection } from './WeeklyGoalSection.jsx';

export function SettingsPage() {
  return (
    <>
      <PageHeader
        title="Profile & Settings"
        subtitle="Manage your appearance and application preferences."
      />
      <div className="flex max-w-[720px] flex-col gap-6">
        <section
          aria-labelledby="theme-heading"
          className="rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-[var(--shadow-sm)] lg:p-6"
        >
          <h2 id="theme-heading" className="text-base font-semibold leading-[1.4] text-fg">
            Theme
          </h2>
          <p className="mb-4 mt-1 text-sm text-fg-muted">
            Choose how SkillTrack looks. System automatically matches your device&apos;s Light or
            Dark setting.
          </p>
          <ThemeSelector />
        </section>

        <WeeklyGoalSection />

        <PlaceholderCard
          fullWidth
          icon={UserRound}
          title="Profile details are coming later"
          description="Your name, reminder preferences and learning preferences will be managed here in a later phase."
        />
      </div>
    </>
  );
}
