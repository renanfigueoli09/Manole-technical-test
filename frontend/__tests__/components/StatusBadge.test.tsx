import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StatusBadge } from '@/components/ui/StatusBadge';

describe('StatusBadge', () => {
  it('deve exibir "Pendente" para status pendente', () => {
    render(<StatusBadge status="pendente" />);
    expect(screen.getByText('Pendente')).toBeInTheDocument();
  });

  it('deve exibir "Em Andamento" para status em andamento', () => {
    render(<StatusBadge status="em andamento" />);
    expect(screen.getByText('Em Andamento')).toBeInTheDocument();
  });

  it('deve exibir "Concluída" para status concluída', () => {
    render(<StatusBadge status="concluída" />);
    expect(screen.getByText('Concluída')).toBeInTheDocument();
  });
});
