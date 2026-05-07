'use client';

import { useState } from 'react';
import { TaskCard } from '@/components/TaskCard';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Spinner';
import { TaskForm } from '@/components/TaskForm';
import { useTasks } from '@/hooks/useTasks';
import { Task, TaskStatus } from '@/lib/types';

const STATUS_FILTERS: { label: string; value: TaskStatus | undefined }[] = [
  { label: 'Todas', value: undefined },
  { label: 'Pendente', value: 'pendente' },
  { label: 'Em Andamento', value: 'em andamento' },
  { label: 'Concluída', value: 'concluída' },
];

export function TaskList() {
  const [filterStatus, setFilterStatus] = useState<TaskStatus | undefined>(undefined);
  const [page, setPage] = useState(1);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const { tasks, total, totalPages, isLoading, error, createTask, updateTask, deleteTask } =
    useTasks({ status: filterStatus, page, limit: 9 });

  const handleFilterChange = (status: TaskStatus | undefined) => {
    setFilterStatus(status);
    setPage(1);
  };

  const handleCreate = async (data: any) => {
    await createTask(data);
    setIsCreateOpen(false);
  };

  const handleEdit = async (data: any) => {
    if (!editingTask) return;
    await updateTask(editingTask.id, data);
    setEditingTask(null);
  };

  const handleStatusChange = async (id: string, status: TaskStatus) => {
    await updateTask(id, { status });
  };

  return (
    <div className="space-y-6" data-testid="task-list">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1 rounded-xl border border-border bg-surface p-1">
          {STATUS_FILTERS.map(({ label, value }) => (
            <button
              key={label}
              onClick={() => handleFilterChange(value)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                filterStatus === value
                  ? 'bg-accent text-white shadow-glow-accent'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
              data-testid={`filter-${label.toLowerCase().replace(' ', '-')}`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-sm text-text-muted">
            {total} {total === 1 ? 'tarefa' : 'tarefas'}
          </span>
          <button
            onClick={() => setIsCreateOpen(true)}
            className="flex items-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-medium text-white shadow-glow-accent transition-colors hover:bg-accent-hover"
            data-testid="btn-create-task"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Nova tarefa
          </button>
        </div>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-20">
          <Spinner size="lg" />
        </div>
      )}

      {error && !isLoading && (
        <div className="rounded-2xl border border-danger/20 bg-danger/5 px-6 py-8 text-center" role="alert">
          <p className="text-sm text-danger">{error}</p>
        </div>
      )}

      {!isLoading && !error && tasks.length === 0 && (
        <div className="rounded-2xl border border-dashed border-border py-20 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-2">
            <svg className="h-7 w-7 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <p className="text-sm font-medium text-text-secondary">Nenhuma tarefa encontrada</p>
          <p className="mt-1 text-xs text-text-muted">
            {filterStatus ? 'Tente outro filtro ou crie uma nova tarefa.' : 'Crie sua primeira tarefa clicando em "Nova tarefa".'}
          </p>
        </div>
      )}

      {!isLoading && !error && tasks.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onEdit={setEditingTask}
              onDelete={deleteTask}
              onStatusChange={handleStatusChange}
            />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-text-secondary transition-colors hover:border-border-light hover:text-text-primary disabled:opacity-40"
            aria-label="Página anterior"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-medium transition-colors ${
                page === p
                  ? 'bg-accent text-white'
                  : 'border border-border text-text-secondary hover:border-border-light hover:text-text-primary'
              }`}
            >
              {p}
            </button>
          ))}

          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-text-secondary transition-colors hover:border-border-light hover:text-text-primary disabled:opacity-40"
            aria-label="Próxima página"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      )}

      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Nova Tarefa">
        <TaskForm onSubmit={handleCreate} onCancel={() => setIsCreateOpen(false)} />
      </Modal>

      <Modal isOpen={!!editingTask} onClose={() => setEditingTask(null)} title="Editar Tarefa">
        {editingTask && (
          <TaskForm
            task={editingTask}
            onSubmit={handleEdit}
            onCancel={() => setEditingTask(null)}
          />
        )}
      </Modal>
    </div>
  );
}
