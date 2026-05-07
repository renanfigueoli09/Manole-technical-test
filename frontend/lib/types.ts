export type TaskStatus = 'pendente' | 'em andamento' | 'concluída';

export interface Task {
  id: string;
  titulo: string;
  descricao: string | null;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CreateTaskPayload {
  titulo: string;
  descricao?: string;
  status?: TaskStatus;
}

export interface UpdateTaskPayload {
  titulo?: string;
  descricao?: string;
  status?: TaskStatus;
}

export interface LoginPayload {
  client_id: string;
  client_secret: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  expires_in: string;
}

export interface ApiError {
  statusCode: number;
  message: string | string[];
  error?: string;
}

export const STATUS_LABELS: Record<TaskStatus, string> = {
  pendente: 'Pendente',
  'em andamento': 'Em Andamento',
  concluída: 'Concluída',
};

export const STATUS_COLORS: Record<TaskStatus, string> = {
  pendente: 'text-warning bg-warning/10 border-warning/20',
  'em andamento': 'text-accent-light bg-accent/10 border-accent/20',
  concluída: 'text-success bg-success/10 border-success/20',
};

export const STATUS_DOT: Record<TaskStatus, string> = {
  pendente: 'bg-warning',
  'em andamento': 'bg-accent',
  concluída: 'bg-success',
};
