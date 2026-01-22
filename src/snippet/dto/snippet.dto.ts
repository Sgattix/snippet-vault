import { IsString, IsOptional, IsArray, IsBoolean } from 'class-validator';
export class SnippetDto {
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsString()
  code: string;

  @IsString()
  language: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsArray()
  tags?: { id: number; name: string }[];

  @IsOptional()
  @IsBoolean()
  isFavourite?: boolean;
}
