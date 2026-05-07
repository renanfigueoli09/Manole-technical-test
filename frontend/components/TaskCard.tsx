'use client';

import { useState } from 'react';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Task, TaskStatus } from '@/lib/types';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: TaskStatus) => void;
}

export function TaskCard({ task, onEdit, onDelete, onStatusChange }: TaskCardProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await onDelete(task.id);
    } finally {
      setIsDeleting(false);
      setShowConfirm(false);
    }
  };

  const nextStatus: Record<TaskStatus, TaskStatus> = {
    pendente: 'em andamento',
    'em andamento': 'concluída',
    concluída: 'pendente',
  };

  const formattedDate = new Date(task.createdAt).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <article
      className="group relative rounded-2xl border border-border bg-surface p-5 shadow-card transition-all duration-200 hover:border-border-light hover:shadow-card-hover animate-fade-in"
      data-testid="task-card"
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <h3 className="flex-1 text-base font-semibold leading-snug text-text-primary line-clamp-2">
          {task.titulo}
        </h3>
        <StatusBadge status={task.status} />
      </div>

      {task.descricao && (
        <p className="mb-4 text-sm leading-relaxed text-text-secondary line-clamp-2">
          {task.descricao}
        </p>
      )}

      <div className="flex items-center justify-between">
        <time className="text-xs text-text-muted" dateTime={task.createdAt}>
          {formattedDate}
        </time>

        <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          <button
            onClick={() => onStatusChange(task.id, nextStatus[task.status])}
            title={`Mover para "${nextStatus[task.status]}"`}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-accent/10 hover:text-accent-light"
            data-testid="btn-next-status"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>

          <button
            onClick={() => onEdit(task)}
            title="Editar tarefa"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-surface-3 hover:text-text-primary"
            data-testid="btn-edit"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>

          {!showConfirm ? (
            <button
              onClick={() => setShowConfirm(true)}
              title="Excluir tarefa"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-danger/10 hover:text-danger"
              data-testid="btn-delete"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          ) : (
            <div className="flex items-center gap-1">
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="rounded-lg bg-danger/10 px-2 py-1 text-xs font-medium text-danger transition-colors hover:bg-danger/20 disabled:opacity-50"
                data-testid="btn-confirm-delete"
              >
                {isDeleting ? '...' : 'Confirmar'}
              </button>
              <button
                onClick={() => setShowConfirm(false)}
                className="rounded-lg px-2 py-1 text-xs text-text-muted transition-colors hover:text-text-primary"
              >
                Cancelar
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
