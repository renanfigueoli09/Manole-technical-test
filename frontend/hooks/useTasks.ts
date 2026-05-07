'use client';

import { useCallback, useEffect, useState } from 'react';
import api from '@/lib/api';
import {
  CreateTaskPayload,
  PaginatedResponse,
  Task,
  TaskStatus,
  UpdateTaskPayload,
} from '@/lib/types';

interface UseTasksOptions {
  status?: TaskStatus;
  page?: number;
  limit?: number;
}

interface UseTasksState {
  tasks: Task[];
  total: number;
  totalPages: number;
  currentPage: number;
  isLoading: boolean;
  error: string | null;
}

export function useTasks(options: UseTasksOptions = {}) {
  const { status, page = 1, limit = 10 } = options;

  const [state, setState] = useState<UseTasksState>({
    tasks: [],
    total: 0,
    totalPages: 1,
    currentPage: page,
    isLoading: false,
    error: null,
  });

  const fetchTasks = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      const params: Record<string, string | number> = { page, limit };
      if (status) params.status = status;

      const { data } = await api.get<PaginatedResponse<Task>>('/tasks', { params });
      setState({
        tasks: data.data,
        total: data.total,
        totalPages: data.totalPages,
        currentPage: data.page,
        isLoading: false,
        error: null,
      });
    } catch (err: any) {
      const message = err?.response?.data?.message || 'Erro ao carregar tarefas.';
      setState((prev) => ({ ...prev, isLoading: false, error: message }));
    }
  }, [status, page, limit]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const createTask = useCallback(
    async (payload: CreateTaskPayload): Promise<Task> => {
      const { data } = await api.post<Task>('/tasks', payload);
      await fetchTasks();
      return data;
    },
    [fetchTasks],
  );

  const updateTask = useCallback(
    async (id: string, payload: UpdateTaskPayload): Promise<Task> => {
      const { data } = await api.put<Task>(`/tasks/${id}`, payload);
      await fetchTasks();
      return data;
    },
    [fetchTasks],
  );

  const deleteTask = useCallback(
    async (id: string): Promise<void> => {
      await api.delete(`/tasks/${id}`);
      await fetchTasks();
    },
    [fetchTasks],
  );

  return {
    ...state,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
  };
}
