import { Transform } from 'class-transformer';
import { IsDateString, IsInt, IsNumber, IsOptional, IsString, Min, MinLength } from 'class-validator';

export class CreateWorkLogDto {
  @IsDateString()
  workDate!: string;

  @Transform(({ value }) => Number(value))
  @IsInt()
  @Min(1)
  workTypeId!: number;

  @Transform(({ value }) => Number(value))
  @IsNumber()
  @Min(0.01)
  quantity!: number;

  @IsString()
  @MinLength(1)
  unit!: string;

  @Transform(({ value }) => Number(value))
  @IsInt()
  @Min(1)
  userId!: number;

  @IsOptional()
  @IsString()
  comment?: string;
}

export class UpdateWorkLogDto {
  @IsOptional()
  @IsDateString()
  workDate?: string;

  @IsOptional()
  @Transform(({ value }) => Number(value))
  @IsInt()
  @Min(1)
  workTypeId?: number;

  @IsOptional()
  @Transform(({ value }) => Number(value))
  @IsNumber()
  @Min(0.01)
  quantity?: number;

  @IsOptional()
  @IsString()
  @MinLength(1)
  unit?: string;

  @IsOptional()
  @Transform(({ value }) => Number(value))
  @IsInt()
  @Min(1)
  userId?: number;

  @IsOptional()
  @IsString()
  comment?: string;
}
