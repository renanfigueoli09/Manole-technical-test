import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { TaskStatus } from '../entity/task.entity';

export class CreateTaskDto {
  @ApiProperty({
    description: 'Título da tarefa',
    example: 'Implementar autenticação JWT',
    maxLength: 255,
  })
  @IsString({ message: 'O título deve ser uma string' })
  @IsNotEmpty({ message: 'O título é obrigatório' })
  @MaxLength(255, { message: 'O título deve ter no máximo 255 caracteres' })
  titulo: string;

  @ApiPropertyOptional({
    description: 'Descrição detalhada da tarefa',
    example: 'Implementar autenticação usando JWT com client-id e client-secret',
  })
  @IsString({ message: 'A descrição deve ser uma string' })
  @IsOptional()
  descricao?: string;

  @ApiPropertyOptional({
    description: 'Status inicial da tarefa',
    enum: TaskStatus,
    default: TaskStatus.PENDENTE,
    example: TaskStatus.PENDENTE,
  })
  @IsEnum(TaskStatus, {
    message: `O status deve ser um dos valores: ${Object.values(TaskStatus).join(', ')}`,
  })
  @IsOptional()
  status?: TaskStatus;
}
