"use client";

import {
  CheckCircle2,
  CircleDot,
  ClipboardList,
  AlertTriangle,
} from "lucide-react";
import { DashboardStats } from "@/services/dashboard.service";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface StatsCardsProps {
  stats?: DashboardStats;
  isLoading?: boolean;
}

const CARDS = [
  {
    key: "totalTasks" as const,
    label: "Total tasks",
    icon: ClipboardList,
    accent: "text-foreground",
  },
  {
    key: "completedTasks" as const,
    label: "Completed",
    icon: CheckCircle2,
    accent: "text-green-600 dark:text-green-400",
  },
  {
    key: "inProgressTasks" as const,
    label: "In progress",
    icon: CircleDot,
    accent: "text-yellow-600 dark:text-yellow-400",
  },
  {
    key: "overdueTasks" as const,
    label: "Overdue",
    icon: AlertTriangle,
    accent: "text-red-600 dark:text-red-400",
  },
];

export function StatsCards({ stats, isLoading }: StatsCardsProps) {
  if (isLoading || !stats) {
    return (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-24 rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {CARDS.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.key}
            className="rounded-xl border bg-background p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm text-muted-foreground">{card.label}</p>
              <Icon className={cn("size-4", card.accent)} />
            </div>
            <p className={cn("mt-2 text-3xl font-semibold tracking-tight", card.accent)}>
              {stats[card.key]}
            </p>
          </div>
        );
      })}
    </div>
  );
}

export default StatsCards;
