"use client";

import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import { Button } from "@mui/material";
import { TASK_COLUMN_META, type Task, type TaskColumn } from "@/types/task";
import { TaskCard } from "./task-card";

type TaskColumnProps = {
  column: TaskColumn;
  tasks: Task[];
  visibleCount: number;
  isSearchActive: boolean;
  isBusy: boolean;
  onCreateTask: (column: TaskColumn) => void;
  onLoadMore: (column: TaskColumn) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
};

export function TaskColumn({
  column,
  tasks,
  visibleCount,
  isSearchActive,
  isBusy,
  onCreateTask,
  onLoadMore,
  onEditTask,
  onDeleteTask,
}: TaskColumnProps) {
  const meta = TASK_COLUMN_META[column];
  const visibleTasks = tasks.slice(0, visibleCount);
  const hasMore = visibleCount < tasks.length;
  const { isOver, setNodeRef } = useDroppable({
    id: column,
    data: {
      type: "column",
      columnId: column,
    },
  });

  return (
    <section
      ref={setNodeRef}
      aria-labelledby={`${column}-heading`}
      className={`rounded-2xl border bg-slate-50 transition ${
        isOver
          ? "border-sky-400 bg-sky-50"
          : "border-slate-200"
      }`}
    >
      <div className="border-b border-slate-200 px-4 py-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className={`h-2.5 w-2.5 rounded-full ${meta.dotClassName}`}
            />
            <h2
              id={`${column}-heading`}
              className="text-base font-semibold text-slate-900"
            >
              {meta.title}
            </h2>
          </div>
          <span className="rounded-full bg-slate-200 px-2.5 py-1 text-sm font-medium text-slate-700">
            {tasks.length}
          </span>
        </div>
      </div>

      <div className="column-scroll space-y-3 overflow-y-auto px-4 py-4">
        <SortableContext
          items={visibleTasks.map((task) => task.id)}
          strategy={verticalListSortingStrategy}
        >
          {visibleTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              disabled={isBusy}
              onEdit={onEditTask}
              onDelete={onDeleteTask}
            />
          ))}
        </SortableContext>

        {tasks.length === 0 ? (
          <div className="flex min-h-40 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm leading-6 text-slate-500">
            {isSearchActive
              ? "No tasks in this column match the current search."
              : "No tasks in this column yet. Create one or drag a task here."}
          </div>
        ) : null}

        {hasMore ? (
          <Button
            variant="text"
            size="small"
            onClick={() => onLoadMore(column)}
            sx={{
              mb: 1.5,
              color: "#475569",
              justifyContent: "flex-start",
              paddingInline: 0,
            }}
          >
            Show more
          </Button>
        ) : null}

        <Button
          variant="outlined"
          startIcon={<AddRoundedIcon />}
          onClick={() => onCreateTask(column)}
          sx={{
            width: "100%",
            borderColor: "rgba(148, 163, 184, 0.45)",
            color: "#0f172a",
            backgroundColor: "#ffffff",
          }}
        >
          Add Task
        </Button>
      </div>
    </section>
  );
}
