"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import { IconButton, Tooltip } from "@mui/material";
import { TASK_PRIORITY_META, type Task } from "@/types/task";

type TaskCardProps = {
  task: Task;
  disabled?: boolean;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
};

export function TaskCard({
  task,
  disabled = false,
  onEdit,
  onDelete,
}: TaskCardProps) {
  const priorityMeta = TASK_PRIORITY_META[task.priority];

  const {
    attributes,
    isDragging,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({
    id: task.id,
    data: {
      type: "task",
      columnId: task.column,
      taskId: task.id,
    },
    disabled,
  });

  return (
    <article
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      className={`rounded-2xl border px-4 py-4 transition ${
        isDragging
          ? "border-sky-300/60 bg-slate-800/95 opacity-80"
          : "border-slate-800 bg-white hover:border-slate-300"
      }`}
      {...attributes}
      {...listeners}
    >
      <div className="min-w-0">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-1.5">
            <h3 className="break-words text-base font-semibold text-slate-900">
              {task.title}
            </h3>
          </div>

          <div className="flex shrink-0 items-center gap-1 self-start">
            <Tooltip title="Edit task">
              <span>
                <IconButton
                  aria-label={`Edit task ${task.title}`}
                  size="small"
                  color="primary"
                  disabled={disabled}
                  onClick={() => onEdit(task)}
                >
                  <EditRoundedIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
            <Tooltip title="Delete task">
              <span>
                <IconButton
                  aria-label={`Delete task ${task.title}`}
                  size="small"
                  color="error"
                  disabled={disabled}
                  onClick={() => onDelete(task)}
                >
                  <DeleteOutlineRoundedIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
          </div>
        </div>

        <p className="mt-3 text-sm leading-6 text-slate-600">
          {task.description}
        </p>

        <div className="mt-4 flex items-center justify-between gap-3">
          <span
            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${priorityMeta.className}`}
          >
            {priorityMeta.label}
          </span>
         
        </div>
      </div>
    </article>
  );
}
