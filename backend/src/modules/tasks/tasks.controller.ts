import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
  ApiOAuth2,
} from '@nestjs/swagger';
import { CreateTaskDto } from './dto/create-task.dto';
import { QueryTaskDto } from './dto/query-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TasksService } from './tasks.service';
import { AuthGuard } from '@nestjs/passport';
@ApiTags('tasks')
@UseGuards(AuthGuard('jwt'))
@ApiOAuth2(['read', 'write'], 'oauth2')
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Criar uma nova tarefa' })
  @ApiCreatedResponse({ description: 'Tarefa criada com sucesso' })
  @ApiUnauthorizedResponse({ description: 'Token JWT inválido ou ausente' })
  create(@Body() createTaskDto: CreateTaskDto) {
    return this.tasksService.create(createTaskDto);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Listar todas as tarefas com paginação e filtro por status',
    description: 'Exemplo: GET /tasks?status=pendente&page=1&limit=10',
  })
  @ApiOkResponse({ description: 'Lista de tarefas retornada com sucesso' })
  @ApiUnauthorizedResponse({ description: 'Token JWT inválido ou ausente' })
  findAll(@Query() queryDto: QueryTaskDto) {
    return this.tasksService.findAll(queryDto);
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Buscar uma tarefa pelo ID' })
  @ApiOkResponse({ description: 'Tarefa encontrada com sucesso' })
  @ApiNotFoundResponse({ description: 'Tarefa não encontrada' })
  @ApiUnauthorizedResponse({ description: 'Token JWT inválido ou ausente' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.tasksService.findOne(id);
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Atualizar uma tarefa pelo ID' })
  @ApiOkResponse({ description: 'Tarefa atualizada com sucesso' })
  @ApiNotFoundResponse({ description: 'Tarefa não encontrada' })
  @ApiUnauthorizedResponse({ description: 'Token JWT inválido ou ausente' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateTaskDto: UpdateTaskDto,
  ) {
    return this.tasksService.update(id, updateTaskDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Excluir uma tarefa pelo ID' })
  @ApiNoContentResponse({ description: 'Tarefa excluída com sucesso' })
  @ApiNotFoundResponse({ description: 'Tarefa não encontrada' })
  @ApiUnauthorizedResponse({ description: 'Token JWT inválido ou ausente' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.tasksService.remove(id);
  }
}
