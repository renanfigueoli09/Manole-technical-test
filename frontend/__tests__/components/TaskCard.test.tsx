import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TaskCard } from '@/components/TaskCard';
import { Task } from '@/lib/types';

const mockTask: Task = {
  id: 'abc-123',
  titulo: 'Implementar testes',
  descricao: 'Cobrir todos os componentes com Vitest',
  status: 'pendente',
  createdAt: new Date('2024-01-15').toISOString(),
  updatedAt: new Date('2024-01-15').toISOString(),
};

describe('TaskCard', () => {
  it('deve renderizar o título e a descrição da tarefa', () => {
    render(
      <TaskCard
        task={mockTask}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onStatusChange={vi.fn()}
      />,
    );
    expect(screen.getByText('Implementar testes')).toBeInTheDocument();
    expect(screen.getByText('Cobrir todos os componentes com Vitest')).toBeInTheDocument();
  });

  it('deve exibir o badge de status correto', () => {
    render(
      <TaskCard task={mockTask} onEdit={vi.fn()} onDelete={vi.fn()} onStatusChange={vi.fn()} />,
    );
    expect(screen.getByText('Pendente')).toBeInTheDocument();
  });

  it('deve chamar onEdit ao clicar no botão de editar', () => {
    const onEdit = vi.fn();
    render(
      <TaskCard task={mockTask} onEdit={onEdit} onDelete={vi.fn()} onStatusChange={vi.fn()} />,
    );
    fireEvent.click(screen.getByTestId('btn-edit'));
    expect(onEdit).toHaveBeenCalledWith(mockTask);
  });

  it('deve exibir confirmação antes de deletar', () => {
    render(
      <TaskCard task={mockTask} onEdit={vi.fn()} onDelete={vi.fn()} onStatusChange={vi.fn()} />,
    );
    fireEvent.click(screen.getByTestId('btn-delete'));
    expect(screen.getByTestId('btn-confirm-delete')).toBeInTheDocument();
  });

  it('deve chamar onDelete ao confirmar exclusão', async () => {
    const onDelete = vi.fn().mockResolvedValue(undefined);
    render(
      <TaskCard task={mockTask} onEdit={vi.fn()} onDelete={onDelete} onStatusChange={vi.fn()} />,
    );
    fireEvent.click(screen.getByTestId('btn-delete'));
    fireEvent.click(screen.getByTestId('btn-confirm-delete'));
    expect(onDelete).toHaveBeenCalledWith('abc-123');
  });

  it('deve chamar onStatusChange com o próximo status ao clicar em avançar', () => {
    const onStatusChange = vi.fn();
    render(
      <TaskCard
        task={mockTask}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onStatusChange={onStatusChange}
      />,
    );
    fireEvent.click(screen.getByTestId('btn-next-status'));
    expect(onStatusChange).toHaveBeenCalledWith('abc-123', 'em andamento');
  });

  it('não deve exibir descrição quando ela é null', () => {
    const taskSemDesc = { ...mockTask, descricao: null };
    render(
      <TaskCard task={taskSemDesc} onEdit={vi.fn()} onDelete={vi.fn()} onStatusChange={vi.fn()} />,
    );
    expect(screen.queryByText('Cobrir todos os componentes com Vitest')).not.toBeInTheDocument();
  });
});
