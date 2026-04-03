"use client";

import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import {
  Alert,
  Button,
  CircularProgress,
  InputAdornment,
  TextField,
} from "@mui/material";
import { useEffect, useState } from "react";
import {
  useCreateTaskMutation,
  useDeleteTaskMutation,
  useTasks,
  useUpdateTaskMutation,
} from "@/hooks/use-tasks";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { loadMore, setSearchTerm } from "@/store/slices/dashboard-slice";
import {
  COLUMN_ORDER,
  type Task,
  type TaskColumn,
  type TaskFormValues,
} from "@/types/task";
import { TaskColumn as KanbanColumn } from "./task-column";
import { TaskDialog } from "./task-dialog";

function getErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong while updating tasks.";
}

function findTaskById(tasks: Task[], taskId: string | null) {
  if (taskId === null) {
    return null;
  }

  return tasks.find((task) => task.id === taskId) ?? null;
}

function resolveColumnId(overId: string | number | null, tasks: Task[]) {
  if (overId === null) {
    return null;
  }

  const normalizedId = String(overId);

  if (COLUMN_ORDER.includes(normalizedId as TaskColumn)) {
    return normalizedId as TaskColumn;
  }

  return tasks.find((task) => task.id === normalizedId)?.column ?? null;
}

export function KanbanDashboard() {
  const dispatch = useAppDispatch();
  const { searchTerm, visibleCounts } = useAppSelector((state) => state.dashboard);
  const [searchInput, setSearchInput] = useState(searchTerm);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<"create" | "edit">("create");
  const [dialogTask, setDialogTask] = useState<Task | null>(null);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);

  const tasksQuery = useTasks();
  const createTaskMutation = useCreateTaskMutation();
  const updateTaskMutation = useUpdateTaskMutation();
  const deleteTaskMutation = useDeleteTaskMutation();

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      dispatch(setSearchTerm(searchInput));
    }, 300);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [dispatch, searchInput]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const allTasks = tasksQuery.data ?? [];
  const normalizedSearch = searchTerm.trim().toLowerCase();
  const filteredTasks = normalizedSearch
    ? allTasks.filter((task) =>
        `${task.title} ${task.description}`
          .toLowerCase()
          .includes(normalizedSearch),
      )
    : allTasks;
  const isSearchDebouncing = searchInput !== searchTerm;
  const activeTask = findTaskById(allTasks, activeTaskId);
  const isMutating =
    createTaskMutation.isPending ||
    updateTaskMutation.isPending ||
    deleteTaskMutation.isPending;
  const mutationError =
    createTaskMutation.error ??
    updateTaskMutation.error ??
    deleteTaskMutation.error;

  function openCreateDialog(column?: TaskColumn) {
    setDialogMode("create");
    setDialogTask(
      column
        ? {
            id: "__draft__",
            title: "",
            description: "",
            column,
            priority: "medium",
          }
        : null,
    );
    setIsDialogOpen(true);
  }

  function openEditDialog(task: Task) {
    setDialogMode("edit");
    setDialogTask(task);
    setIsDialogOpen(true);
  }

  function closeDialog() {
    if (isMutating) {
      return;
    }

    setIsDialogOpen(false);
    setDialogTask(null);
  }

  async function handleDialogSubmit(values: TaskFormValues) {
    try {
      if (dialogMode === "create") {
        await createTaskMutation.mutateAsync(values);
        setIsDialogOpen(false);
        setDialogTask(null);
        return;
      }

      if (!dialogTask) {
        return;
      }

      await updateTaskMutation.mutateAsync({
        id: dialogTask.id,
        changes: values,
      });
      setIsDialogOpen(false);
      setDialogTask(null);
    } catch {
      // Mutation errors are surfaced through the alert state above.
    }
  }

  async function handleDeleteTask(task: Task) {
    try {
      await deleteTaskMutation.mutateAsync(task.id);
    } catch {
      // Mutation errors are surfaced through the alert state above.
    }
  }

  function handleDragStart(event: DragStartEvent) {
    setActiveTaskId(String(event.active.id));
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveTaskId(null);

    const taskId = String(event.active.id);
    const task = findTaskById(allTasks, taskId);

    if (!task || !event.over) {
      return;
    }

    const overColumn =
      (event.over.data.current?.columnId as TaskColumn | undefined) ??
      resolveColumnId(event.over.id, allTasks);

    if (!overColumn || overColumn === task.column) {
      return;
    }

    updateTaskMutation.mutate({
      id: task.id,
      changes: {
        column: overColumn,
      },
    });
  }

  return (
    <section className="min-h-screen bg-white text-slate-900">
      <nav className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1600px] flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-sm font-semibold text-white">
              KT
            </div>
            <div>
              <p className="text-base font-semibold uppercase tracking-[0.18em] text-slate-900">
                Kanban Board
              </p>
              <p className="text-sm text-slate-500">
                {filteredTasks.length} {filteredTasks.length === 1 ? "task" : "tasks"}
              </p>
            </div>
          </div>

          <div className="w-full lg:max-w-md">
            <TextField
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search tasks"
              aria-label="Search tasks"
              fullWidth
              size="small"
              variant="outlined"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRoundedIcon sx={{ color: "#64748b", fontSize: 20 }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                "& .MuiOutlinedInput-root": {
                  backgroundColor: "#fff",
                },
                "& .MuiInputBase-input::placeholder": {
                  color: "#64748b",
                  opacity: 1,
                },
              }}
            />
          </div>
        </div>
      </nav>

      <div className="mx-auto flex max-w-[1600px] flex-col gap-5 px-4 py-5 sm:px-6 lg:px-8">
        {isSearchDebouncing ? (
          <p className="text-sm text-slate-500">Updating results...</p>
        ) : null}

        {tasksQuery.isError ? (
          <Alert
            severity="error"
            action={
              <Button color="inherit" size="small" onClick={() => tasksQuery.refetch()}>
                Retry
              </Button>
            }
          >
            Unable to load tasks. Start the local json-server at
            <span className="ml-1 font-mono">http://localhost:4000/tasks</span>
            and try again.
          </Alert>
        ) : null}

        {mutationError ? (
          <Alert severity="error">{getErrorMessage(mutationError)}</Alert>
        ) : null}

        {tasksQuery.isLoading ? (
          <div className="flex min-h-[24rem] items-center justify-center rounded-2xl border border-slate-200 bg-slate-50">
            <div className="flex items-center gap-3 text-slate-700">
              <CircularProgress size={26} />
              <span>Loading tasks...</span>
            </div>
          </div>
        ) : null}

        {!tasksQuery.isLoading && !tasksQuery.isError ? (
          <>
            {allTasks.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center">
                <h2 className="text-2xl font-semibold text-slate-900">
                  No tasks yet
                </h2>
                <p className="mx-auto mt-3 max-w-xl text-base leading-7 text-slate-500">
                  Create your first task to populate the board.
                </p>
              </div>
            ) : null}

            {allTasks.length > 0 ? (
              <DndContext
                sensors={sensors}
                collisionDetection={closestCorners}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
                onDragCancel={() => setActiveTaskId(null)}
              >
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                  {COLUMN_ORDER.map((column) => {
                    const columnTasks = filteredTasks.filter(
                      (task) => task.column === column,
                    );

                    return (
                      <KanbanColumn
                        key={column}
                        column={column}
                        tasks={columnTasks}
                        visibleCount={visibleCounts[column]}
                        isSearchActive={Boolean(normalizedSearch)}
                        isBusy={isMutating}
                        onCreateTask={openCreateDialog}
                        onLoadMore={(nextColumn) => dispatch(loadMore(nextColumn))}
                        onEditTask={openEditDialog}
                        onDeleteTask={handleDeleteTask}
                      />
                    );
                  })}
                </div>

                <DragOverlay>
                  {activeTask ? (
                    <div className="w-[20rem] max-w-[calc(100vw-2rem)] rounded-2xl border border-sky-300 bg-white px-4 py-4 shadow-lg">
                      <h3 className="text-base font-semibold text-slate-900">
                        {activeTask.title}
                      </h3>
                      <p className="mt-3 text-sm leading-6 text-slate-600">
                        {activeTask.description}
                      </p>
                    </div>
                  ) : null}
                </DragOverlay>
              </DndContext>
            ) : null}
          </>
        ) : null}
      </div>

      <TaskDialog
        key={`${dialogMode}-${dialogTask?.id ?? "new"}-${isDialogOpen ? "open" : "closed"}`}
        open={isDialogOpen}
        mode={dialogMode}
        task={dialogTask}
        isPending={createTaskMutation.isPending || updateTaskMutation.isPending}
        onClose={closeDialog}
        onSubmit={handleDialogSubmit}
      />
    </section>
  );
}
