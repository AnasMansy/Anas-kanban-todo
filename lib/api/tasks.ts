import type { Task, TaskFormValues } from "@/types/task";
import { apiClient } from "./client";

type ApiTask = Omit<Task, "id"> & {
  id: number | string;
};

function normalizeTask(task: ApiTask): Task {
  return {
    ...task,
    id: String(task.id),
  };
}

export async function getTasks() {
  const response = await apiClient.get<ApiTask[]>("/tasks");

  return response.data.map(normalizeTask).reverse();
}

export async function createTask(payload: TaskFormValues) {
  const response = await apiClient.post<ApiTask>("/tasks", payload);

  return normalizeTask(response.data);
}

export async function updateTask(
  id: Task["id"],
  changes: Partial<TaskFormValues>,
) {
  const response = await apiClient.patch<ApiTask>(`/tasks/${id}`, changes);

  return normalizeTask(response.data);
}

export async function deleteTask(id: Task["id"]) {
  await apiClient.delete(`/tasks/${id}`);

  return id;
}
