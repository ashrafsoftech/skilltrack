/* Weekly learning activity Recharts bar chart (Phase 4 P4-D11).
   Uses the same Monday-through-today local rule as the weekly goal so the
   chart total always equals the goal count. Future days are zero; an empty
   week shows an honest empty state instead of an empty chart. */

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

function ActivityTooltip({ active, payload }) {
  if (!active || !payload?.length) {
    return null;
  }
  const item = payload[0].payload;
  return (
    <div className="rounded-[var(--radius-md)] border border-border-strong bg-surface-elevated px-3 py-2 text-[13px] text-fg shadow-[var(--shadow-hover)]">
      <p className="font-semibold">{item.dayLabel}</p>
      <p className="mt-0.5 text-fg-muted">{item.count} completed learning tasks</p>
    </div>
  );
}

export function WeeklyActivityChart({ activity }) {
  const total = activity.reduce((sum, item) => sum + item.count, 0);
  const hasData = total > 0;

  return (
    <section
      aria-labelledby="weekly-activity-heading"
      className="rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-[var(--shadow-sm)] lg:p-6"
    >
      <div className="flex flex-col gap-1">
        <h2 id="weekly-activity-heading" className="text-lg font-semibold leading-[1.35] text-fg">
          Weekly learning activity
        </h2>
        <p id="weekly-activity-summary" className="text-sm leading-[1.5] text-fg-muted">
          Monday–Sunday completed learning tasks: {total} total this week.
        </p>
      </div>

      {!hasData ? (
        <div className="mt-4 flex h-[200px] items-center justify-center rounded-[var(--radius-lg)] border border-dashed border-border bg-surface-muted px-4 text-center">
          <p className="text-sm leading-[1.5] text-fg-muted">
            No completed learning tasks recorded for this week yet.
          </p>
        </div>
      ) : (
        <figure
          aria-labelledby="weekly-activity-heading"
          aria-describedby="weekly-activity-summary"
          className="mt-4 min-w-0"
        >
          <div className="weekly-activity-chart h-[240px] w-full min-w-0 lg:h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activity} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="var(--border)"
                />
                <XAxis
                  dataKey="dayLabel"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: 'var(--fg-muted)', fontSize: 12 }}
                />
                <YAxis
                  allowDecimals={false}
                  width={36}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: 'var(--fg-muted)', fontSize: 12 }}
                  label={{
                    value: 'Tasks',
                    angle: -90,
                    position: 'insideLeft',
                    fill: 'var(--fg-muted)',
                    fontSize: 12,
                  }}
                />
                <Tooltip
                  content={<ActivityTooltip />}
                  cursor={{ fill: 'var(--surface-muted)' }}
                />
                <Bar
                  dataKey="count"
                  fill="var(--primary)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={44}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <table className="sr-only">
            <caption>Weekly learning activity counts</caption>
            <thead>
              <tr>
                <th scope="col">Day</th>
                <th scope="col">Completed learning tasks</th>
              </tr>
            </thead>
            <tbody>
              {activity.map((item) => (
                <tr key={item.date}>
                  <th scope="row">{item.dayLabel}</th>
                  <td>{item.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </figure>
      )}
    </section>
  );
}
