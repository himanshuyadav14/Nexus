"use client";

import {
  TASK_LABEL_LABELS,
  TASK_PRIORITY_LABELS,
  TASK_STATUS_LABELS,
} from "@/lib/constants";
import { WorkspaceMember } from "@/types/workspace.types";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";

export interface TaskFiltersState {
  status: string;
  priority: string;
  label: string;
  assignee: string;
}

interface TaskFiltersProps {
  value: TaskFiltersState;
  onChange: (next: TaskFiltersState) => void;
  members?: WorkspaceMember[];
}

const ALL = "__all__";

export function TaskFilters({ value, onChange, members = [] }: TaskFiltersProps) {
  const set = (key: keyof TaskFiltersState, v: string | null) => {
    const next = v === ALL || !v ? "" : v;
    onChange({ ...value, [key]: next });
  };

  const hasFilters =
    value.status || value.priority || value.label || value.assignee;

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
      <div className="space-y-1">
        <Label className="text-xs text-muted-foreground">Status</Label>
        <Select
          value={value.status || ALL}
          onValueChange={(v) => set("status", v)}
        >
          <SelectTrigger className="w-full sm:w-36">
            <SelectValue placeholder="All" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All</SelectItem>
            {Object.entries(TASK_STATUS_LABELS).map(([k, label]) => (
              <SelectItem key={k} value={k}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1">
        <Label className="text-xs text-muted-foreground">Priority</Label>
        <Select
          value={value.priority || ALL}
          onValueChange={(v) => set("priority", v)}
        >
          <SelectTrigger className="w-full sm:w-32">
            <SelectValue placeholder="All" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All</SelectItem>
            {Object.entries(TASK_PRIORITY_LABELS).map(([k, label]) => (
              <SelectItem key={k} value={k}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1">
        <Label className="text-xs text-muted-foreground">Label</Label>
        <Select
          value={value.label || ALL}
          onValueChange={(v) => set("label", v)}
        >
          <SelectTrigger className="w-full sm:w-32">
            <SelectValue placeholder="All" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All</SelectItem>
            {Object.entries(TASK_LABEL_LABELS).map(([k, label]) => (
              <SelectItem key={k} value={k}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1">
        <Label className="text-xs text-muted-foreground">Assignee</Label>
        <Select
          value={value.assignee || ALL}
          onValueChange={(v) => set("assignee", v)}
        >
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="All" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All</SelectItem>
            {members.map((m) => {
              const user = typeof m.userId === "object" ? m.userId : null;
              if (!user) return null;
              return (
                <SelectItem key={m._id} value={user._id}>
                  {user.name}
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>
      </div>

      {hasFilters && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() =>
            onChange({ status: "", priority: "", label: "", assignee: "" })
          }
        >
          Clear
        </Button>
      )}
    </div>
  );
}

export default TaskFilters;
