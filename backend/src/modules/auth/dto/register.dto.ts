import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsString,
  IsEmail,
  IsNotEmpty,
  MinLength,
  MaxLength,
  Matches,
  IsOptional,
  IsUUID,
} from 'class-validator';

function normalizeOptionalPersonId(value: unknown): unknown {
  return typeof value === 'string' && value.trim() === '' ? undefined : value;
}

export class RegisterDto {
  @ApiProperty({ example: 'joao.silva', description: 'Unique username' })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(100)
  @Matches(/^[a-zA-Z0-9._-]+$/, {
    message:
      'Username can only contain letters, numbers, dots, hyphens and underscores',
  })
  username!: string;

  @ApiProperty({ example: 'joao@email.com', description: 'Email address' })
  @IsEmail()
  @IsNotEmpty()
  @MaxLength(255)
  email!: string;

  @ApiProperty({
    example: 'SecureP@ss123',
    description:
      'Password (min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special)',
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  @MaxLength(100)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, {
    message:
      'Password must contain at least 1 uppercase, 1 lowercase, 1 number and 1 special character',
  })
  password!: string;

  @ApiPropertyOptional({
    format: 'uuid',
    description:
      'Optional link to an existing person. Omit this field if the account is not linked to a person.',
  })
  @Transform(({ value }) => normalizeOptionalPersonId(value))
  @IsOptional()
  @IsUUID()
  personId?: string;
}
