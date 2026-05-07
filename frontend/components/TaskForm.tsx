'use client';

import { useState } from 'react';
import { Spinner } from '@/components/ui/Spinner';
import { CreateTaskPayload, Task, TaskStatus, UpdateTaskPayload } from '@/lib/types';

interface TaskFormProps {
  task?: Task;
  onSubmit: (data: CreateTaskPayload | UpdateTaskPayload) => Promise<void>;
  onCancel: () => void;
}

export function TaskForm({ task, onSubmit, onCancel }: TaskFormProps) {
  const [titulo, setTitulo] = useState(task?.titulo ?? '');
  const [descricao, setDescricao] = useState(task?.descricao ?? '');
  const [status, setStatus] = useState<TaskStatus>(task?.status ?? 'pendente');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEditing = !!task;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titulo.trim()) {
      setError('O título é obrigatório.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const payload: CreateTaskPayload | UpdateTaskPayload = {
        titulo: titulo.trim(),
        descricao: descricao.trim() || undefined,
        status,
      };
      await onSubmit(payload);
    } catch (err: any) {
      const msg = err?.response?.data?.message;
      setError(Array.isArray(msg) ? msg.join(', ') : msg || 'Erro ao salvar tarefa.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" data-testid="task-form">
      <div className="space-y-1.5">
        <label htmlFor="titulo" className="block text-sm font-medium text-text-secondary">
          Título <span className="text-danger">*</span>
        </label>
        <input
          id="titulo"
          type="text"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          placeholder="Ex: Implementar autenticação JWT"
          maxLength={255}
          className="w-full rounded-xl border border-border bg-surface-2 px-4 py-2.5 text-sm text-text-primary placeholder-text-muted transition-colors focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent/50"
          data-testid="input-titulo"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="descricao" className="block text-sm font-medium text-text-secondary">
          Descrição
        </label>
        <textarea
          id="descricao"
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
          placeholder="Descreva os detalhes da tarefa..."
          rows={3}
          className="w-full resize-none rounded-xl border border-border bg-surface-2 px-4 py-2.5 text-sm text-text-primary placeholder-text-muted transition-colors focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent/50"
          data-testid="input-descricao"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="status" className="block text-sm font-medium text-text-secondary">
          Status
        </label>
        <select
          id="status"
          value={status}
          onChange={(e) => setStatus(e.target.value as TaskStatus)}
          className="w-full rounded-xl border border-border bg-surface-2 px-4 py-2.5 text-sm text-text-primary transition-colors focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent/50"
          data-testid="select-status"
        >
          <option value="pendente">Pendente</option>
          <option value="em andamento">Em Andamento</option>
          <option value="concluída">Concluída</option>
        </select>
      </div>

      {error && (
        <p className="rounded-lg border border-danger/20 bg-danger/10 px-4 py-2.5 text-sm text-danger" role="alert">
          {error}
        </p>
      )}

      <div className="flex items-center justify-end gap-3 pt-1">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="rounded-xl border border-border px-5 py-2.5 text-sm font-medium text-text-secondary transition-colors hover:border-border-light hover:text-text-primary disabled:opacity-50"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
          data-testid="btn-submit"
        >
          {isSubmitting && <Spinner size="sm" />}
          {isEditing ? 'Salvar alterações' : 'Criar tarefa'}
        </button>
      </div>
    </form>
  );
}
