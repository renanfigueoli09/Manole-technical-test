import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { QueryTaskDto } from './dto/query-task.dto';
import { Task, TaskStatus } from './entity/task.entity';
import { TasksService } from './tasks.service';

// Mock factory para o repositório TypeORM
const mockTaskRepository = () => ({
  create: jest.fn(),
  save: jest.fn(),
  findOne: jest.fn(),
  remove: jest.fn(),
  createQueryBuilder: jest.fn(),
});

// Dados de mock
const mockTask: Task = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  titulo: 'Tarefa de Teste',
  descricao: 'Descrição da tarefa de teste',
  status: TaskStatus.PENDENTE,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
};

const mockTasksList: Task[] = [
  mockTask,
  {
    ...mockTask,
    id: '550e8400-e29b-41d4-a716-446655440001',
    titulo: 'Segunda Tarefa',
    status: TaskStatus.EM_ANDAMENTO,
  },
  {
    ...mockTask,
    id: '550e8400-e29b-41d4-a716-446655440002',
    titulo: 'Terceira Tarefa',
    status: TaskStatus.CONCLUIDA,
  },
];

describe('TasksService', () => {
  let service: TasksService;
  let repository: jest.Mocked<Repository<Task>>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        {
          provide: getRepositoryToken(Task),
          useFactory: mockTaskRepository,
        },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
    repository = module.get(getRepositoryToken(Task));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('deve ser definido', () => {
    expect(service).toBeDefined();
  });

  // ─── CREATE ────────────────────────────────────────────────────────────────

  describe('create()', () => {
    it('deve criar uma tarefa com sucesso', async () => {
      const createDto = {
        titulo: 'Nova Tarefa',
        descricao: 'Descrição',
        status: TaskStatus.PENDENTE,
      };

      repository.create.mockReturnValue(mockTask);
      repository.save.mockResolvedValue(mockTask);

      const result = await service.create(createDto);

      expect(repository.create).toHaveBeenCalledWith(createDto);
      expect(repository.save).toHaveBeenCalledWith(mockTask);
      expect(result).toEqual(mockTask);
    });

    it('deve criar uma tarefa sem descrição', async () => {
      const createDto = { titulo: 'Tarefa sem descrição' };

      const taskWithoutDesc = {
        ...mockTask,
        descricao: null,
      };

      repository.create.mockReturnValue(taskWithoutDesc as unknown as Task);

      repository.save.mockResolvedValue(taskWithoutDesc as unknown as Task);

      const result = await service.create(createDto);

      expect(result.descricao).toBeNull();
    });
    it('deve criar uma tarefa com status padrão PENDENTE quando não informado', async () => {
      const createDto = { titulo: 'Tarefa Pendente' };
      const pendingTask = { ...mockTask, status: TaskStatus.PENDENTE };

      repository.create.mockReturnValue(pendingTask);
      repository.save.mockResolvedValue(pendingTask);

      const result = await service.create(createDto);

      expect(result.status).toBe(TaskStatus.PENDENTE);
    });
  });

  // ─── FIND ALL ──────────────────────────────────────────────────────────────

  describe('findAll()', () => {
    const buildMockQueryBuilder = (tasks: Task[], total: number) => ({
      orderBy: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      take: jest.fn().mockReturnThis(),
      getCount: jest.fn().mockResolvedValue(total),
      getMany: jest.fn().mockResolvedValue(tasks),
    });

    it('deve retornar lista paginada de tarefas sem filtro', async () => {
      const queryDto: QueryTaskDto = { page: 1, limit: 10 };
      const mockQB = buildMockQueryBuilder(mockTasksList, 3);
      repository.createQueryBuilder.mockReturnValue(mockQB as any);

      const result = await service.findAll(queryDto);

      expect(result.data).toEqual(mockTasksList);
      expect(result.total).toBe(3);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
      expect(result.totalPages).toBe(1);
    });

    it('deve filtrar tarefas por status', async () => {
      const queryDto: QueryTaskDto = {
        status: TaskStatus.PENDENTE,
        page: 1,
        limit: 10,
      };
      const pendingTasks = mockTasksList.filter(
        (t) => t.status === TaskStatus.PENDENTE,
      );
      const mockQB = buildMockQueryBuilder(pendingTasks, 1);
      repository.createQueryBuilder.mockReturnValue(mockQB as any);

      const result = await service.findAll(queryDto);

      expect(mockQB.where).toHaveBeenCalledWith('task.status = :status', {
        status: TaskStatus.PENDENTE,
      });
      expect(result.data).toHaveLength(1);
    });

    it('deve calcular totalPages corretamente', async () => {
      const queryDto: QueryTaskDto = { page: 1, limit: 2 };
      const mockQB = buildMockQueryBuilder(mockTasksList.slice(0, 2), 5);
      repository.createQueryBuilder.mockReturnValue(mockQB as any);

      const result = await service.findAll(queryDto);

      expect(result.totalPages).toBe(3); // ceil(5/2) = 3
    });

    it('deve aplicar skip e take corretamente na paginação', async () => {
      const queryDto: QueryTaskDto = { page: 2, limit: 5 };
      const mockQB = buildMockQueryBuilder([], 10);
      repository.createQueryBuilder.mockReturnValue(mockQB as any);

      await service.findAll(queryDto);

      expect(mockQB.skip).toHaveBeenCalledWith(5); // (2-1) * 5
      expect(mockQB.take).toHaveBeenCalledWith(5);
    });

    it('deve não aplicar filtro de status quando não informado', async () => {
      const queryDto: QueryTaskDto = { page: 1, limit: 10 };
      const mockQB = buildMockQueryBuilder(mockTasksList, 3);
      repository.createQueryBuilder.mockReturnValue(mockQB as any);

      await service.findAll(queryDto);

      expect(mockQB.where).not.toHaveBeenCalled();
    });
  });

  // ─── FIND ONE ──────────────────────────────────────────────────────────────

  describe('findOne()', () => {
    it('deve retornar uma tarefa pelo ID', async () => {
      repository.findOne.mockResolvedValue(mockTask);

      const result = await service.findOne(mockTask.id);

      expect(repository.findOne).toHaveBeenCalledWith({
        where: { id: mockTask.id },
      });
      expect(result).toEqual(mockTask);
    });

    it('deve lançar NotFoundException quando tarefa não existe', async () => {
      repository.findOne.mockResolvedValue(null);

      await expect(service.findOne('id-inexistente')).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.findOne('id-inexistente')).rejects.toThrow(
        'Tarefa com ID "id-inexistente" não encontrada',
      );
    });
  });

  // ─── UPDATE ────────────────────────────────────────────────────────────────

  describe('update()', () => {
    it('deve atualizar uma tarefa com sucesso', async () => {
      const updateDto = { status: TaskStatus.EM_ANDAMENTO };
      const updatedTask = { ...mockTask, ...updateDto };

      repository.findOne.mockResolvedValue(mockTask);
      repository.save.mockResolvedValue(updatedTask);

      const result = await service.update(mockTask.id, updateDto);

      expect(repository.save).toHaveBeenCalled();
      expect(result.status).toBe(TaskStatus.EM_ANDAMENTO);
    });

    it('deve lançar NotFoundException ao atualizar tarefa inexistente', async () => {
      repository.findOne.mockResolvedValue(null);

      await expect(
        service.update('id-inexistente', { titulo: 'Novo título' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('deve atualizar apenas os campos fornecidos', async () => {
      const updateDto = { titulo: 'Título Atualizado' };
      const updatedTask = { ...mockTask, titulo: 'Título Atualizado' };

      repository.findOne.mockResolvedValue({ ...mockTask });
      repository.save.mockResolvedValue(updatedTask);

      const result = await service.update(mockTask.id, updateDto);

      expect(result.titulo).toBe('Título Atualizado');
      expect(result.status).toBe(mockTask.status); // status não mudou
    });
  });

  // ─── REMOVE ────────────────────────────────────────────────────────────────

  describe('remove()', () => {
    it('deve remover uma tarefa com sucesso', async () => {
      repository.findOne.mockResolvedValue(mockTask);
      repository.remove.mockResolvedValue(mockTask);

      await service.remove(mockTask.id);

      expect(repository.remove).toHaveBeenCalledWith(mockTask);
    });

    it('deve lançar NotFoundException ao remover tarefa inexistente', async () => {
      repository.findOne.mockResolvedValue(null);

      await expect(service.remove('id-inexistente')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
