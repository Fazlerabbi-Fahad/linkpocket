"use client";

import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

// Theme variables, so the charts follow light and dark mode.
const tick = { fill: "var(--muted-foreground)", fontSize: 12 };
const tooltip = {
  contentStyle: { background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, color: "var(--foreground)", fontSize: 14 },
  labelStyle: { color: "var(--foreground)" },
  itemStyle: { color: "var(--foreground)" },
  cursor: { stroke: "var(--border)", fill: "var(--muted)" },
};

type Day = { date: string; count: number };

const shortDate = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString(undefined, { month: "short", day: "numeric", timeZone: "UTC" });

/** One card per chart, with a text summary for screen readers. */
function ChartCard({ title, summary, children }: { title: string; summary: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-border bg-card p-4 shadow-sm">
      <h3>{title}</h3>
      <div role="img" aria-label={`${title}. ${summary}`} className="mt-3 h-56">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          {children as React.ReactElement}
        </ResponsiveContainer>
      </div>
    </section>
  );
}

export function DailyChart({ title, data, color, noun }: { title: string; data: Day[]; color: string; noun: string }) {
  const total = data.reduce((sum, d) => sum + d.count, 0);
  return (
    <ChartCard title={title} summary={`${total} ${noun} in the last ${data.length} days.`}>
      <AreaChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: -16 }}>
        <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="date" tickFormatter={shortDate} tick={tick} stroke="var(--border)" minTickGap={24} />
        <YAxis allowDecimals={false} tick={tick} stroke="var(--border)" />
        <Tooltip {...tooltip} labelFormatter={(label) => shortDate(String(label))} formatter={(value) => [value, noun]} />
        <Area type="monotone" dataKey="count" stroke={color} strokeWidth={2} fill={color} fillOpacity={0.15} />
      </AreaChart>
    </ChartCard>
  );
}

export function PlanChart({ plans }: { plans: { free: number; pro: number; team: number } }) {
  const data = [
    { name: "Free", count: plans.free },
    { name: "Pro", count: plans.pro },
    { name: "Team", count: plans.team },
  ];
  return (
    <ChartCard title="Plans" summary={`Free ${plans.free}, Pro ${plans.pro}, Team ${plans.team}.`}>
      <BarChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: -16 }}>
        <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="name" tick={tick} stroke="var(--border)" />
        <YAxis allowDecimals={false} tick={tick} stroke="var(--border)" />
        <Tooltip {...tooltip} formatter={(value) => [value, "users"]} />
        <Bar dataKey="count" fill="var(--link)" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ChartCard>
  );
}
