"use client";

import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
} from "@mui/material";
import { useState } from "react";
import {
  COLUMN_ORDER,
  PRIORITY_ORDER,
  TASK_COLUMN_META,
  TASK_PRIORITY_META,
  type Task,
  type TaskFormValues,
} from "@/types/task";

type TaskDialogProps = {
  open: boolean;
  mode: "create" | "edit";
  task: Task | null;
  isPending: boolean;
  onClose: () => void;
  onSubmit: (values: TaskFormValues) => Promise<void>;
};

const emptyForm: TaskFormValues = {
  title: "",
  description: "",
  column: "backlog",
  priority: "medium",
};

type ValidationErrors = Partial<Record<keyof TaskFormValues, string>>;

export function TaskDialog({
  open,
  mode,
  task,
  isPending,
  onClose,
  onSubmit,
}: TaskDialogProps) {
  const [formValues, setFormValues] = useState<TaskFormValues>(() =>
    task
      ? {
          title: task.title,
          description: task.description,
          column: task.column,
          priority: task.priority,
        }
      : emptyForm,
  );
  const [errors, setErrors] = useState<ValidationErrors>({});

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextValues: TaskFormValues = {
      title: formValues.title.trim(),
      description: formValues.description.trim(),
      column: formValues.column,
      priority: formValues.priority,
    };

    const nextErrors: ValidationErrors = {};

    if (!nextValues.title) {
      nextErrors.title = "Title is required.";
    }

    if (!nextValues.description) {
      nextErrors.description = "Description is required.";
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    await onSubmit(nextValues);
  }

  return (
    <Dialog
      open={open}
      onClose={isPending ? undefined : onClose}
      fullWidth
      maxWidth="sm"
      aria-labelledby="task-dialog-title"
    >
      <form onSubmit={handleSubmit}>
        <DialogTitle id="task-dialog-title">
          {mode === "create" ? "Create task" : "Update task"}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            <TextField
              label="Title"
              name="title"
              value={formValues.title}
              onChange={(event) =>
                setFormValues((currentValues) => ({
                  ...currentValues,
                  title: event.target.value,
                }))
              }
              error={Boolean(errors.title)}
              helperText={errors.title ?? "Keep it concise and action-oriented."}
              fullWidth
              autoFocus
            />
            <TextField
              label="Description"
              name="description"
              value={formValues.description}
              onChange={(event) =>
                setFormValues((currentValues) => ({
                  ...currentValues,
                  description: event.target.value,
                }))
              }
              error={Boolean(errors.description)}
              helperText={
                errors.description ?? "Add enough detail for the next assignee."
              }
              multiline
              minRows={4}
              fullWidth
            />
            <TextField
              select
              label="Column"
              name="column"
              value={formValues.column}
              onChange={(event) =>
                setFormValues((currentValues) => ({
                  ...currentValues,
                  column: event.target.value as TaskFormValues["column"],
                }))
              }
              fullWidth
            >
              {COLUMN_ORDER.map((column) => (
                <MenuItem key={column} value={column}>
                  {TASK_COLUMN_META[column].title}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label="Priority"
              name="priority"
              value={formValues.priority}
              onChange={(event) =>
                setFormValues((currentValues) => ({
                  ...currentValues,
                  priority: event.target.value as TaskFormValues["priority"],
                }))
              }
              fullWidth
            >
              {PRIORITY_ORDER.map((priority) => (
                <MenuItem key={priority} value={priority}>
                  {TASK_PRIORITY_META[priority].label}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={onClose} disabled={isPending} color="inherit">
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={isPending}>
            {isPending
              ? mode === "create"
                ? "Creating..."
                : "Saving..."
              : mode === "create"
                ? "Create task"
                : "Save changes"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
