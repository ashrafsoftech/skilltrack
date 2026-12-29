/* One skill card on Learning Details (DESIGN.md section 2.4).
   Simple tracking: a skill with no topics uses its own checkbox.
   Detailed tracking: a skill with topics expands to show independent topic rows. */

import { Check, ChevronDown, ChevronRight, ListPlus, Pencil, Plus, Trash2 } from 'lucide-react';
import { Button } from '../../components/Button.jsx';
import { Checkbox } from '../../components/Checkbox.jsx';

export function SkillCard({
  skill,
  topics,
  isExpanded,
  onToggleExpand,
  onToggleComplete,
  onAddTopic,
  onAddTask = null,
  onAddTaskForTopic = null,
  onEditSkill,
  onDeleteSkill,
  onEditTopic,
  onDeleteTopic,
  onToggleTopic,
}) {
  const hasTopics = topics.length > 0;
  const completedTopics = topics.filter((topic) => topic.completed).length;
  const progressLabel = hasTopics
    ? `${completedTopics}/${topics.length} topics`
    : skill.completed
      ? 'Complete'
      : 'Incomplete';
  const topicsId = `skill-topics-${skill.id}`;
  const targetChipClasses =
    'inline-flex items-center rounded-full bg-surface-muted px-2 py-0.5 text-xs font-medium text-fg-muted';
  const progressChipClasses =
    'inline-flex items-center gap-1 rounded-full bg-surface-muted px-2 py-0.5 text-xs font-medium text-fg-muted';
  const progressContent = (
    <>
      {hasTopics && skill.completed ? (
        <Check size={14} strokeWidth={2} aria-hidden="true" />
      ) : null}
      {progressLabel}
    </>
  );

  return (
    <article className="rounded-[var(--radius-lg)] border border-border bg-surface p-4 shadow-[var(--shadow-sm)] lg:p-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
          {hasTopics ? (
            <button
              type="button"
              onClick={onToggleExpand}
              aria-expanded={isExpanded}
              aria-controls={topicsId}
              aria-label={isExpanded ? `Hide topics for ${skill.title}` : `Show topics for ${skill.title}`}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] text-fg-muted hover:bg-surface-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:h-8 lg:w-8"
            >
              {isExpanded ? (
                <ChevronDown size={18} strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <ChevronRight size={18} strokeWidth={1.75} aria-hidden="true" />
              )}
            </button>
          ) : null}

          <Checkbox
            checked={skill.completed}
            onChange={onToggleComplete}
            label={
              skill.completed
                ? `Mark ${skill.title} incomplete`
                : `Mark ${skill.title} complete`
            }
          />

          <h3
            className={`min-w-0 flex-1 break-words text-base font-semibold leading-[1.4] ${
              skill.completed ? 'text-fg-muted line-through' : 'text-fg'
            }`}
          >
            {skill.title}
          </h3>
        </div>

        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:gap-1.5 lg:shrink-0">
          <div className="flex flex-wrap items-center gap-2 lg:contents">
            {skill.targetDate ? (
              <span className={targetChipClasses}>Target: {skill.targetDate}</span>
            ) : null}
            <span className={progressChipClasses}>{progressContent}</span>
          </div>

          <div className="flex items-center gap-1 lg:shrink-0">
            <Button variant="secondary" size="sm" onClick={onAddTopic}>
              <Plus size={16} strokeWidth={2} aria-hidden="true" />
              Add Topic
            </Button>
            {onAddTask ? (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onAddTask(skill)}
                aria-label={`Add task for skill: ${skill.title}`}
              >
                <ListPlus size={16} strokeWidth={1.75} aria-hidden="true" />
              </Button>
            ) : null}
            <Button
              variant="ghost"
              size="icon"
              onClick={onEditSkill}
              aria-label={`Edit skill: ${skill.title}`}
            >
              <Pencil size={16} strokeWidth={1.75} aria-hidden="true" />
            </Button>
            <Button
              variant="dangerGhost"
              size="icon"
              onClick={onDeleteSkill}
              aria-label={`Delete skill: ${skill.title}`}
            >
              <Trash2 size={16} strokeWidth={1.75} aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>

      {skill.description ? (
        <p className="mt-2 text-sm leading-5 text-fg-muted lg:ml-12">{skill.description}</p>
      ) : null}

      {hasTopics && isExpanded ? (
        <ul
          id={topicsId}
          className="ml-3 mt-3 flex flex-col gap-2 border-l-2 border-border pl-3 lg:ml-8 lg:pl-3"
        >
          {topics.map((topic) => (
            <li
              key={topic.id}
              className="group flex min-h-[40px] items-center gap-2 rounded-[var(--radius-md)] px-2 py-1.5 hover:bg-surface-muted lg:min-h-9"
            >
              <Checkbox
                checked={topic.completed}
                onChange={() => onToggleTopic(topic.id)}
                label={
                  topic.completed
                    ? `Mark ${topic.title} incomplete`
                    : `Mark ${topic.title} complete`
                }
                size="sm"
              />
              <span
                className={`min-w-0 flex-1 break-words text-sm leading-5 ${
                  topic.completed ? 'text-fg-muted' : 'text-fg'
                }`}
              >
                {topic.title}
              </span>
              <div className="flex items-center gap-1 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100">
                {onAddTaskForTopic ? (
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={() => onAddTaskForTopic(topic)}
                    aria-label={`Add task for topic: ${topic.title}`}
                  >
                    <ListPlus size={14} strokeWidth={1.75} aria-hidden="true" />
                  </Button>
                ) : null}
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={() => onEditTopic(topic)}
                  aria-label={`Edit topic: ${topic.title}`}
                >
                  <Pencil size={14} strokeWidth={1.75} aria-hidden="true" />
                </Button>
                <Button
                  variant="dangerGhost"
                  size="xs"
                  onClick={() => onDeleteTopic(topic)}
                  aria-label={`Delete topic: ${topic.title}`}
                >
                  <Trash2 size={14} strokeWidth={1.75} aria-hidden="true" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </article>
  );
}
