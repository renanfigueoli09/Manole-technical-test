import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { TaskStatus } from '../entity/task.entity';

export class UpdateTaskDto {
  @ApiPropertyOptional({
    description: 'Novo título da tarefa',
    example: 'Implementar autenticação JWT atualizado',
    maxLength: 255,
  })
  @IsString({ message: 'O título deve ser uma string' })
  @IsOptional()
  @MaxLength(255, { message: 'O título deve ter no máximo 255 caracteres' })
  titulo?: string;

  @ApiPropertyOptional({
    description: 'Nova descrição da tarefa',
    example: 'Descrição atualizada',
  })
  @IsString({ message: 'A descrição deve ser uma string' })
  @IsOptional()
  descricao?: string;

  @ApiPropertyOptional({
    description: 'Novo status da tarefa',
    enum: TaskStatus,
    example: TaskStatus.EM_ANDAMENTO,
  })
  @IsEnum(TaskStatus, {
    message: `O status deve ser um dos valores: ${Object.values(TaskStatus).join(', ')}`,
  })
  @IsOptional()
  status?: TaskStatus;
}
