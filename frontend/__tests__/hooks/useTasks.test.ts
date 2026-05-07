import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useTasks } from '@/hooks/useTasks';
import { PaginatedResponse, Task } from '@/lib/types';

vi.mock('@/lib/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
    interceptors: {
      request: { use: vi.fn() },
      response: { use: vi.fn() },
    },
  },
}));

import api from '@/lib/api';

const mockTask: Task = {
  id: '1',
  titulo: 'Tarefa Mock',
  descricao: 'Descrição mock',
  status: 'pendente',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const mockPaginatedResponse: PaginatedResponse<Task> = {
  data: [mockTask],
  total: 1,
  page: 1,
  limit: 10,
  totalPages: 1,
};

describe('useTasks', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (api.get as any).mockResolvedValue({ data: mockPaginatedResponse });
  });

  afterEach(() => vi.clearAllMocks());

  it('deve carregar tarefas ao montar', async () => {
    const { result } = renderHook(() => useTasks());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.tasks).toEqual([mockTask]);
    expect(result.current.total).toBe(1);
  });

  it('deve chamar a API com parâmetros de paginação corretos', async () => {
    renderHook(() => useTasks({ page: 2, limit: 5 }));
    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith('/tasks', {
        params: expect.objectContaining({ page: 2, limit: 5 }),
      });
    });
  });

  it('deve incluir filtro de status na query quando fornecido', async () => {
    renderHook(() => useTasks({ status: 'pendente' }));
    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith('/tasks', {
        params: expect.objectContaining({ status: 'pendente' }),
      });
    });
  });

  it('deve definir estado de erro quando a API falha', async () => {
    (api.get as any).mockRejectedValue({
      response: { data: { message: 'Erro de servidor' } },
    });

    const { result } = renderHook(() => useTasks());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.error).toBe('Erro de servidor');
    expect(result.current.tasks).toEqual([]);
  });

  it('deve criar tarefa e recarregar a lista', async () => {
    const newTask = { ...mockTask, id: '2', titulo: 'Nova Tarefa' };
    (api.post as any).mockResolvedValue({ data: newTask });

    const { result } = renderHook(() => useTasks());
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      await result.current.createTask({ titulo: 'Nova Tarefa' });
    });

    expect(api.post).toHaveBeenCalledWith('/tasks', { titulo: 'Nova Tarefa' });
    expect(api.get).toHaveBeenCalledTimes(2);
  });

  it('deve atualizar tarefa e recarregar a lista', async () => {
    const updated = { ...mockTask, status: 'concluída' as const };
    (api.put as any).mockResolvedValue({ data: updated });

    const { result } = renderHook(() => useTasks());
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      await result.current.updateTask('1', { status: 'concluída' });
    });

    expect(api.put).toHaveBeenCalledWith('/tasks/1', { status: 'concluída' });
  });

  it('deve deletar tarefa e recarregar a lista', async () => {
    (api.delete as any).mockResolvedValue({});

    const { result } = renderHook(() => useTasks());
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      await result.current.deleteTask('1');
    });

    expect(api.delete).toHaveBeenCalledWith('/tasks/1');
  });
});
