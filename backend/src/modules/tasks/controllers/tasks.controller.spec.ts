import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { QueryTaskDto } from '../dto/query-task.dto';
import { Task, TaskStatus } from '../entity/task.entity';
import { TasksController } from './tasks.controller';
import { PaginatedResult, TasksService } from '../services/tasks.service';

const mockTasksService = {
  create: jest.fn(),
  findAll: jest.fn(),
  findOne: jest.fn(),
  update: jest.fn(),
  remove: jest.fn(),
};

const mockTask: Task = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  titulo: 'Tarefa de Teste',
  descricao: 'Descrição da tarefa de teste',
  status: TaskStatus.PENDENTE,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
};

const mockPaginatedResult: PaginatedResult<Task> = {
  data: [mockTask],
  total: 1,
  page: 1,
  limit: 10,
  totalPages: 1,
};

describe('TasksController', () => {
  let controller: TasksController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TasksController],
      providers: [{ provide: TasksService, useValue: mockTasksService }],
    }).compile();

    controller = module.get<TasksController>(TasksController);
  });

  afterEach(() => jest.clearAllMocks());

  it('deve ser definido', () => {
    expect(controller).toBeDefined();
  });

  describe('create()', () => {
    it('deve criar uma tarefa e retorná-la', async () => {
      const dto = { titulo: 'Nova Tarefa', descricao: 'Desc' };
      mockTasksService.create.mockResolvedValue(mockTask);

      const result = await controller.create(dto as any);

      expect(mockTasksService.create).toHaveBeenCalledWith(dto);
      expect(result).toEqual(mockTask);
    });
  });

  describe('findAll()', () => {
    it('deve retornar lista paginada de tarefas', async () => {
      const query: QueryTaskDto = { page: 1, limit: 10 };
      mockTasksService.findAll.mockResolvedValue(mockPaginatedResult);

      const result = await controller.findAll(query);

      expect(mockTasksService.findAll).toHaveBeenCalledWith(query);
      expect(result).toEqual(mockPaginatedResult);
    });

    it('deve passar filtro de status para o service', async () => {
      const query: QueryTaskDto = {
        status: TaskStatus.PENDENTE,
        page: 1,
        limit: 10,
      };
      mockTasksService.findAll.mockResolvedValue(mockPaginatedResult);

      await controller.findAll(query);

      expect(mockTasksService.findAll).toHaveBeenCalledWith(
        expect.objectContaining({ status: TaskStatus.PENDENTE }),
      );
    });
  });

  describe('findOne()', () => {
    it('deve retornar uma tarefa pelo ID', async () => {
      mockTasksService.findOne.mockResolvedValue(mockTask);

      const result = await controller.findOne(mockTask.id);

      expect(mockTasksService.findOne).toHaveBeenCalledWith(mockTask.id);
      expect(result).toEqual(mockTask);
    });

    it('deve propagar NotFoundException do service', async () => {
      mockTasksService.findOne.mockRejectedValue(new NotFoundException());

      await expect(controller.findOne('id-invalido')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update()', () => {
    it('deve atualizar e retornar a tarefa', async () => {
      const dto = { status: TaskStatus.CONCLUIDA };
      const updated = { ...mockTask, ...dto };
      mockTasksService.update.mockResolvedValue(updated);

      const result = await controller.update(mockTask.id, dto as any);

      expect(mockTasksService.update).toHaveBeenCalledWith(mockTask.id, dto);
      expect(result.status).toBe(TaskStatus.CONCLUIDA);
    });
  });

  describe('remove()', () => {
    it('deve remover a tarefa sem retornar conteúdo', async () => {
      mockTasksService.remove.mockResolvedValue(undefined);

      const result = await controller.remove(mockTask.id);

      expect(mockTasksService.remove).toHaveBeenCalledWith(mockTask.id);
      expect(result).toBeUndefined();
    });
  });
});
