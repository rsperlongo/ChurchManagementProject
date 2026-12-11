import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsEmail,
  IsOptional,
  IsEnum,
  IsDateString,
  IsBoolean,
  MaxLength,
  MinLength,
} from 'class-validator';
import {
  Gender,
  MaritalStatus,
  MembershipStatus,
} from '../entities/person.entity';

export class CreatePersonDto {
  @ApiProperty({ example: 'João da Silva', description: 'Full name' })
  @IsString()
  @MinLength(3)
  @MaxLength(255)
  fullName: string;

  @ApiPropertyOptional({ example: 'João', description: 'Preferred name' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  preferredName?: string;

  @ApiPropertyOptional({
    example: '123.456.789-00',
    description: 'CPF (Brazilian ID)',
  })
  @IsOptional()
  @IsString()
  @MaxLength(14)
  cpf?: string;

  @ApiPropertyOptional({
    example: '12.345.678-9',
    description: 'RG (Brazilian ID)',
  })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  rg?: string;

  @ApiPropertyOptional({
    example: '1990-05-15',
    description: 'Birth date (ISO 8601)',
  })
  @IsOptional()
  @IsDateString()
  birthDate?: string;

  @ApiPropertyOptional({ enum: Gender, example: Gender.MALE })
  @IsOptional()
  @IsEnum(Gender)
  gender?: Gender;

  @ApiPropertyOptional({ enum: MaritalStatus, example: MaritalStatus.SINGLE })
  @IsOptional()
  @IsEnum(MaritalStatus)
  maritalStatus?: MaritalStatus;

  // Contact
  @ApiPropertyOptional({ example: 'joao@email.com' })
  @IsOptional()
  @IsEmail()
  @MaxLength(255)
  email?: string;

  @ApiPropertyOptional({ example: '(11) 3456-7890' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  phone?: string;

  @ApiPropertyOptional({ example: '(11) 98765-4321' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  mobile?: string;

  // Address
  @ApiPropertyOptional({ example: 'Rua das Flores' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  addressStreet?: string;

  @ApiPropertyOptional({ example: '123' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  addressNumber?: string;

  @ApiPropertyOptional({ example: 'Apto 45' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  addressComplement?: string;

  @ApiPropertyOptional({ example: 'Centro' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  addressNeighborhood?: string;

  @ApiPropertyOptional({ example: 'São Paulo' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  addressCity?: string;

  @ApiPropertyOptional({ example: 'SP' })
  @IsOptional()
  @IsString()
  @MaxLength(2)
  addressState?: string;

  @ApiPropertyOptional({ example: '01234-567' })
  @IsOptional()
  @IsString()
  @MaxLength(10)
  addressZipcode?: string;

  // Ecclesiastical
  @ApiPropertyOptional({
    enum: MembershipStatus,
    example: MembershipStatus.VISITOR,
  })
  @IsOptional()
  @IsEnum(MembershipStatus)
  membershipStatus?: MembershipStatus;

  @ApiPropertyOptional({ example: '2000-06-10' })
  @IsOptional()
  @IsDateString()
  baptismDate?: string;

  @ApiPropertyOptional({ example: '2010-08-20' })
  @IsOptional()
  @IsDateString()
  professionOfFaithDate?: string;

  @ApiPropertyOptional({ example: '2010-09-01' })
  @IsOptional()
  @IsDateString()
  membershipDate?: string;

  @ApiPropertyOptional({ example: 'Igreja Presbiteriana - Campinas' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  originChurch?: string;

  @ApiPropertyOptional({ example: 'https://example.com/photo.jpg' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  photoUrl?: string;

  @ApiPropertyOptional({ example: 'Membro ativo no ministério de louvor' })
  @IsOptional()
  @IsString()
  notes?: string;

  // LGPD
  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  dataProcessingConsent?: boolean;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  publicDirectory?: boolean;
}
