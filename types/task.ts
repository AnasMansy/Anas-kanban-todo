export const COLUMN_ORDER = [
  "backlog",
  "in_progress",
  "review",
  "done",
] as const;

export type TaskColumn = (typeof COLUMN_ORDER)[number];
export const PRIORITY_ORDER = ["high", "medium", "low"] as const;
export type TaskPriority = (typeof PRIORITY_ORDER)[number];

export type Task = {
  id: string;
  title: string;
  description: string;
  column: TaskColumn;
  priority: TaskPriority;
};

export type TaskFormValues = Omit<Task, "id">;

export const TASK_COLUMN_META: Record<
  TaskColumn,
  {
    title: string;
    description: string;
    accentClassName: string;
    dotClassName: string;
  }
> = {
  backlog: {
    title: "Backlog",
    description: "Ideas and unstarted work waiting to be picked up.",
    accentClassName: "from-sky-400/30 to-cyan-300/10",
    dotClassName: "bg-slate-400",
  },
  in_progress: {
    title: "In Progress",
    description: "Active work currently moving through implementation.",
    accentClassName: "from-amber-400/30 to-orange-300/10",
    dotClassName: "bg-amber-500",
  },
  review: {
    title: "Review",
    description: "Tasks that need validation, QA, or stakeholder review.",
    accentClassName: "from-fuchsia-400/25 to-pink-300/10",
    dotClassName: "bg-violet-500",
  },
  done: {
    title: "Done",
    description: "Completed work that is ready to be archived or shipped.",
    accentClassName: "from-emerald-400/30 to-green-300/10",
    dotClassName: "bg-emerald-500",
  },
};

export const TASK_PRIORITY_META: Record<
  TaskPriority,
  {
    label: string;
    className: string;
  }
> = {
  high: {
    label: "High",
    className: "bg-rose-100 text-rose-700",
  },
  medium: {
    label: "Medium",
    className: "bg-amber-100 text-amber-700",
  },
  low: {
    label: "Low",
    className: "bg-emerald-100 text-emerald-700",
  },
};
