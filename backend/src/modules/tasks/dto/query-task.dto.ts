import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, Max, Min } from 'class-validator';
import { TaskStatus } from '../entity/task.entity';

export class QueryTaskDto {
  @ApiPropertyOptional({
    description: 'Filtrar por status da tarefa',
    enum: TaskStatus,
    example: TaskStatus.PENDENTE,
  })
  @IsEnum(TaskStatus, {
    message: `O status deve ser um dos valores: ${Object.values(TaskStatus).join(', ')}`,
  })
  @IsOptional()
  status?: TaskStatus;

  @ApiPropertyOptional({
    description: 'Número da página (começa em 1)',
    minimum: 1,
    default: 1,
    example: 1,
  })
  @Type(() => Number)
  @IsInt({ message: 'A página deve ser um número inteiro' })
  @Min(1, { message: 'A página deve ser no mínimo 1' })
  @IsOptional()
  page?: number = 1;

  @ApiPropertyOptional({
    description: 'Quantidade de itens por página',
    minimum: 1,
    maximum: 100,
    default: 10,
    example: 10,
  })
  @Type(() => Number)
  @IsInt({ message: 'O limit deve ser um número inteiro' })
  @Min(1, { message: 'O limit deve ser no mínimo 1' })
  @Max(100, { message: 'O limit deve ser no máximo 100' })
  @IsOptional()
  limit?: number = 10;
}
