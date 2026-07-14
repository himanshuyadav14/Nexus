"use client";

import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  CompletionTrendItem,
  TasksByProjectItem,
  TasksByStatusItem,
} from "@/services/dashboard.service";
import { TASK_STATUS_LABELS } from "@/lib/constants";
import { Skeleton } from "@/components/ui/skeleton";

const STATUS_CHART_COLORS: Record<string, string> = {
  TODO: "#71717a",
  IN_PROGRESS: "#eab308",
  IN_REVIEW: "#ca8a04",
  DONE: "#22c55e",
  CANCELLED: "#ef4444",
};

interface DashboardChartsProps {
  tasksByStatus?: TasksByStatusItem[];
  tasksByProject?: TasksByProjectItem[];
  completionTrend?: CompletionTrendItem[];
  isLoading?: boolean;
}

function ChartCard({
  title,
  subtitle,
  children,
  className,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-xl border bg-card p-4 ${className ?? ""}`}>
      <div className="mb-4">
        <h2 className="text-sm font-semibold tracking-tight">{title}</h2>
        {subtitle ? (
          <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>
        ) : null}
      </div>
      {children}
    </section>
  );
}

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="flex h-[220px] items-center justify-center text-sm text-muted-foreground">
      {message}
    </div>
  );
}

const tooltipStyle: CSSProperties = {
  backgroundColor: "var(--popover)",
  border: "1px solid var(--border)",
  borderRadius: "8px",
  fontSize: "12px",
  color: "var(--popover-foreground)",
};

export function DashboardCharts({
  tasksByStatus = [],
  tasksByProject = [],
  completionTrend = [],
  isLoading,
}: DashboardChartsProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const statusData = useMemo(
    () =>
      tasksByStatus
        .filter((item) => item.count > 0)
        .map((item) => ({
          name: TASK_STATUS_LABELS[item.status] ?? item.status,
          status: item.status,
          value: item.count,
          fill: STATUS_CHART_COLORS[item.status] ?? "#71717a",
        })),
    [tasksByStatus]
  );

  const projectData = useMemo(
    () =>
      tasksByProject.map((item) => ({
        name:
          item.projectName.length > 16
            ? `${item.projectName.slice(0, 14)}…`
            : item.projectName,
        fullName: item.projectName,
        count: item.count,
        fill: item.color || "#71717a",
      })),
    [tasksByProject]
  );

  const trendData = useMemo(
    () =>
      completionTrend.map((item) => {
        const d = new Date(`${item.date}T12:00:00`);
        return {
          date: item.date,
          label: d.toLocaleDateString(undefined, {
            weekday: "short",
            month: "short",
            day: "numeric",
          }),
          shortLabel: d.toLocaleDateString(undefined, { weekday: "short" }),
          completed: item.count,
        };
      }),
    [completionTrend]
  );

  if (isLoading) {
    return (
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-[300px] w-full rounded-xl" />
        <Skeleton className="h-[300px] w-full rounded-xl" />
        <Skeleton className="h-[300px] w-full rounded-xl lg:col-span-2" />
      </div>
    );
  }

  if (!mounted) {
    return (
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-[300px] w-full rounded-xl" />
        <Skeleton className="h-[300px] w-full rounded-xl" />
        <Skeleton className="h-[300px] w-full rounded-xl lg:col-span-2" />
      </div>
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <ChartCard
        title="Task status"
        subtitle="Breakdown across the workspace"
      >
        {statusData.length === 0 ? (
          <EmptyChart message="No tasks yet" />
        ) : (
          <div className="h-[240px] w-full animate-in fade-in duration-500">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={86}
                  paddingAngle={2}
                  strokeWidth={0}
                >
                  {statusData.map((entry) => (
                    <Cell key={entry.status} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value) => [`${value} tasks`, "Count"]}
                />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  iconType="circle"
                  wrapperStyle={{ fontSize: 12 }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </ChartCard>

      <ChartCard
        title="Tasks per project"
        subtitle="Distribution by project color"
      >
        {projectData.length === 0 ? (
          <EmptyChart message="No project tasks yet" />
        ) : (
          <div className="h-[240px] w-full animate-in fade-in duration-500">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={projectData}
                layout="vertical"
                margin={{ top: 4, right: 12, left: 4, bottom: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                  className="stroke-border"
                />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={{ fontSize: 11 }}
                  className="fill-muted-foreground"
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={88}
                  tick={{ fontSize: 11 }}
                  className="fill-muted-foreground"
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value) => [`${value} tasks`, "Tasks"]}
                  labelFormatter={(_, payload) =>
                    (payload?.[0]?.payload?.fullName as string) || ""
                  }
                />
                <Bar dataKey="count" radius={[0, 6, 6, 0]} maxBarSize={22}>
                  {projectData.map((entry) => (
                    <Cell key={entry.fullName} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </ChartCard>

      <ChartCard
        className="lg:col-span-2"
        title="7-day completion trend"
        subtitle="Tasks marked done each day"
      >
        <div className="h-[260px] w-full animate-in fade-in duration-700">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={trendData}
              margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="nexusDoneFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#22c55e" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#22c55e" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                className="stroke-border"
                vertical={false}
              />
              <XAxis
                dataKey="shortLabel"
                tick={{ fontSize: 11 }}
                className="fill-muted-foreground"
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                width={28}
                tick={{ fontSize: 11 }}
                className="fill-muted-foreground"
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                labelFormatter={(_, payload) =>
                  (payload?.[0]?.payload?.label as string) || ""
                }
                formatter={(value) => [`${value} completed`, "Done"]}
              />
              <Area
                type="monotone"
                dataKey="completed"
                stroke="#22c55e"
                strokeWidth={2.25}
                fill="url(#nexusDoneFill)"
                activeDot={{ r: 4, fill: "#22c55e" }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>
    </div>
  );
}

export default DashboardCharts;
