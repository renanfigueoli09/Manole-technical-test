import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TaskForm } from '@/components/TaskForm';
import { Task } from '@/lib/types';

const mockTask: Task = {
  id: '1',
  titulo: 'Tarefa existente',
  descricao: 'Descrição existente',
  status: 'pendente',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

describe('TaskForm', () => {
  it('deve renderizar o formulário de criação', () => {
    render(<TaskForm onSubmit={vi.fn()} onCancel={vi.fn()} />);
    expect(screen.getByTestId('task-form')).toBeInTheDocument();
    expect(screen.getByTestId('input-titulo')).toBeInTheDocument();
    expect(screen.getByTestId('input-descricao')).toBeInTheDocument();
    expect(screen.getByTestId('select-status')).toBeInTheDocument();
    expect(screen.getByTestId('btn-submit')).toHaveTextContent('Criar tarefa');
  });

  it('deve pré-preencher os campos ao editar uma tarefa', () => {
    render(<TaskForm task={mockTask} onSubmit={vi.fn()} onCancel={vi.fn()} />);
    expect(screen.getByTestId('input-titulo')).toHaveValue('Tarefa existente');
    expect(screen.getByTestId('input-descricao')).toHaveValue('Descrição existente');
    expect(screen.getByTestId('btn-submit')).toHaveTextContent('Salvar alterações');
  });

  it('deve exibir erro quando título está vazio ao submeter', async () => {
    render(<TaskForm onSubmit={vi.fn()} onCancel={vi.fn()} />);
    fireEvent.click(screen.getByTestId('btn-submit'));
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('O título é obrigatório.');
    });
  });

  it('deve chamar onSubmit com os dados corretos', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<TaskForm onSubmit={onSubmit} onCancel={vi.fn()} />);

    await userEvent.type(screen.getByTestId('input-titulo'), 'Nova Tarefa');
    await userEvent.type(screen.getByTestId('input-descricao'), 'Descrição da tarefa');
    fireEvent.click(screen.getByTestId('btn-submit'));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ titulo: 'Nova Tarefa', descricao: 'Descrição da tarefa' }),
      );
    });
  });

  it('deve chamar onCancel ao clicar em Cancelar', () => {
    const onCancel = vi.fn();
    render(<TaskForm onSubmit={vi.fn()} onCancel={onCancel} />);
    fireEvent.click(screen.getByText('Cancelar'));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('deve exibir erro da API quando onSubmit rejeita', async () => {
    const onSubmit = vi.fn().mockRejectedValue({
      response: { data: { message: 'Erro do servidor' } },
    });
    render(<TaskForm onSubmit={onSubmit} onCancel={vi.fn()} />);

    await userEvent.type(screen.getByTestId('input-titulo'), 'Tarefa');
    fireEvent.click(screen.getByTestId('btn-submit'));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Erro do servidor');
    });
  });

  it('deve permitir alterar o status', async () => {
    render(<TaskForm onSubmit={vi.fn()} onCancel={vi.fn()} />);
    const select = screen.getByTestId('select-status') as HTMLSelectElement;
    await userEvent.selectOptions(select, 'em andamento');
    expect(select.value).toBe('em andamento');
  });
});
