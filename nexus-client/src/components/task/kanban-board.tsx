"use client";

import { useMemo, useState } from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { Task, TaskStatus } from "@/types/task.types";
import { useReorderTasks } from "@/hooks/use-tasks";
import { KanbanColumn } from "./kanban-column";
import { TaskCard } from "./task-card";

const COLUMNS: TaskStatus[] = [
  "TODO",
  "IN_PROGRESS",
  "IN_REVIEW",
  "DONE",
  "CANCELLED",
];

interface KanbanBoardProps {
  workspaceId: string;
  projectId: string;
  tasks: Task[];
  onTaskClick: (task: Task) => void;
}

export function KanbanBoard({
  workspaceId,
  projectId,
  tasks,
  onTaskClick,
}: KanbanBoardProps) {
  const reorder = useReorderTasks(workspaceId, projectId);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [localTasks, setLocalTasks] = useState<Task[] | null>(null);

  const displayTasks = localTasks ?? tasks;

  const byStatus = useMemo(() => {
    const map: Record<TaskStatus, Task[]> = {
      TODO: [],
      IN_PROGRESS: [],
      IN_REVIEW: [],
      DONE: [],
      CANCELLED: [],
    };
    displayTasks.forEach((t) => {
      map[t.status]?.push(t);
    });
    Object.keys(map).forEach((key) => {
      map[key as TaskStatus].sort((a, b) => a.position - b.position);
    });
    return map;
  }, [displayTasks]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  const findContainer = (id: string): TaskStatus | null => {
    if (COLUMNS.includes(id as TaskStatus)) return id as TaskStatus;
    const task = displayTasks.find((t) => t._id === id);
    return task?.status ?? null;
  };

  const handleDragStart = (event: DragStartEvent) => {
    const task = displayTasks.find((t) => t._id === event.active.id);
    setActiveTask(task ?? null);
    setLocalTasks([...tasks]);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) {
      setLocalTasks(null);
      return;
    }

    const activeId = String(active.id);
    const overId = String(over.id);

    const fromStatus = findContainer(activeId);
    const toStatus =
      findContainer(overId) ||
      (COLUMNS.includes(overId as TaskStatus)
        ? (overId as TaskStatus)
        : null);

    if (!fromStatus || !toStatus) {
      setLocalTasks(null);
      return;
    }

    const source = [...byStatus[fromStatus]];
    const dest =
      fromStatus === toStatus ? source : [...byStatus[toStatus]];

    const activeIndex = source.findIndex((t) => t._id === activeId);
    if (activeIndex < 0) {
      setLocalTasks(null);
      return;
    }

    let overIndex = dest.findIndex((t) => t._id === overId);
    if (overIndex < 0) overIndex = dest.length;

    let nextTasks = [...displayTasks];

    if (fromStatus === toStatus) {
      const reordered = arrayMove(source, activeIndex, overIndex);
      const updates = reordered.map((t, i) => ({ ...t, position: i }));
      nextTasks = nextTasks.map((t) => {
        const u = updates.find((x) => x._id === t._id);
        return u ?? t;
      });
      setLocalTasks(nextTasks);
      reorder.mutate(
        updates.map((t) => ({
          id: t._id,
          position: t.position,
          status: fromStatus,
        })),
        { onSettled: () => setLocalTasks(null) }
      );
    } else {
      const [moved] = source.splice(activeIndex, 1);
      const movedTask = { ...moved, status: toStatus };
      dest.splice(overIndex, 0, movedTask);

      const sourceUpdates = source.map((t, i) => ({ ...t, position: i }));
      const destUpdates = dest.map((t, i) => ({
        ...t,
        position: i,
        status: toStatus,
      }));

      const updateMap = new Map(
        [...sourceUpdates, ...destUpdates].map((t) => [t._id, t])
      );
      nextTasks = nextTasks.map((t) => updateMap.get(t._id) ?? t);
      setLocalTasks(nextTasks);

      reorder.mutate(
        [...sourceUpdates, ...destUpdates].map((t) => ({
          id: t._id,
          position: t.position,
          status: t.status,
        })),
        { onSettled: () => setLocalTasks(null) }
      );
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => {
        setActiveTask(null);
        setLocalTasks(null);
      }}
    >
      <div className="flex gap-3 overflow-x-auto pb-4">
        {COLUMNS.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            tasks={byStatus[status]}
            onTaskClick={onTaskClick}
          />
        ))}
      </div>

      <DragOverlay>
        {activeTask ? <TaskCard task={activeTask} isDragging /> : null}
      </DragOverlay>
    </DndContext>
  );
}

export default KanbanBoard;
