import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
  OTHER = 'OTHER',
  PREFER_NOT_TO_SAY = 'PREFER_NOT_TO_SAY',
}

export enum MaritalStatus {
  SINGLE = 'SINGLE',
  MARRIED = 'MARRIED',
  DIVORCED = 'DIVORCED',
  WIDOWED = 'WIDOWED',
  SEPARATED = 'SEPARATED',
}

export enum MembershipStatus {
  VISITOR = 'VISITOR',
  CONGREGANT = 'CONGREGANT',
  NON_COMMUNING = 'NON_COMMUNING',
  COMMUNING = 'COMMUNING',
  INACTIVE = 'INACTIVE',
  TRANSFERRED = 'TRANSFERRED',
  EXCLUDED = 'EXCLUDED',
  DECEASED = 'DECEASED',
}

@Entity({ schema: 'core', name: 'persons' })
export class Person {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Personal Information
  @ApiProperty({ example: 'João da Silva' })
  @Column({ name: 'full_name', type: 'varchar', length: 255 })
  fullName!: string;

  @ApiPropertyOptional({ example: 'João' })
  @Column({
    name: 'preferred_name',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  preferredName?: string;

  @ApiPropertyOptional({ example: '123.456.789-00' })
  @Column({ type: 'varchar', length: 14, unique: true, nullable: true })
  cpf?: string;

  @ApiPropertyOptional({ example: '12.345.678-9' })
  @Column({ type: 'varchar', length: 20, nullable: true })
  rg?: string;

  @ApiPropertyOptional({ example: '1990-05-15' })
  @Column({ name: 'birth_date', type: 'date', nullable: true })
  birthDate?: Date;

  @ApiPropertyOptional({ enum: Gender, example: Gender.MALE })
  @Column({ type: 'varchar', length: 20, nullable: true })
  gender?: Gender;

  @ApiPropertyOptional({ enum: MaritalStatus, example: MaritalStatus.MARRIED })
  @Column({
    name: 'marital_status',
    type: 'varchar',
    length: 30,
    nullable: true,
  })
  maritalStatus?: MaritalStatus;

  // Contact Information
  @ApiPropertyOptional({ example: 'joao@email.com' })
  @Column({ type: 'varchar', length: 255, nullable: true })
  email?: string;

  @ApiPropertyOptional({ example: '(11) 3456-7890' })
  @Column({ type: 'varchar', length: 20, nullable: true })
  phone?: string;

  @ApiPropertyOptional({ example: '(11) 98765-4321' })
  @Column({ type: 'varchar', length: 20, nullable: true })
  mobile?: string;

  // Address
  @ApiPropertyOptional({ example: 'Rua das Flores' })
  @Column({
    name: 'address_street',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  addressStreet?: string;

  @ApiPropertyOptional({ example: '123' })
  @Column({
    name: 'address_number',
    type: 'varchar',
    length: 20,
    nullable: true,
  })
  addressNumber?: string;

  @ApiPropertyOptional({ example: 'Apto 45' })
  @Column({
    name: 'address_complement',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  addressComplement?: string;

  @ApiPropertyOptional({ example: 'Centro' })
  @Column({
    name: 'address_neighborhood',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  addressNeighborhood?: string;

  @ApiPropertyOptional({ example: 'São Paulo' })
  @Column({
    name: 'address_city',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  addressCity?: string;

  @ApiPropertyOptional({ example: 'SP' })
  @Column({ name: 'address_state', type: 'varchar', length: 2, nullable: true })
  addressState?: string;

  @ApiPropertyOptional({ example: '01234-567' })
  @Column({
    name: 'address_zipcode',
    type: 'varchar',
    length: 10,
    nullable: true,
  })
  addressZipcode?: string;

  // Ecclesiastical Status
  @ApiProperty({ enum: MembershipStatus, example: MembershipStatus.COMMUNING })
  @Column({
    name: 'membership_status',
    type: 'varchar',
    length: 30,
    default: MembershipStatus.VISITOR,
  })
  membershipStatus!: MembershipStatus;

  @ApiPropertyOptional({ example: '2000-06-10' })
  @Column({ name: 'baptism_date', type: 'date', nullable: true })
  baptismDate?: Date;

  @ApiPropertyOptional({ example: '2010-08-20' })
  @Column({ name: 'profession_of_faith_date', type: 'date', nullable: true })
  professionOfFaithDate?: Date;

  @ApiPropertyOptional({ example: '2010-09-01' })
  @Column({ name: 'membership_date', type: 'date', nullable: true })
  membershipDate?: Date;

  @ApiPropertyOptional({ example: '2020-01-15' })
  @Column({ name: 'inactive_date', type: 'date', nullable: true })
  inactiveDate?: Date;

  @ApiPropertyOptional({ example: 'Mudou de cidade' })
  @Column({ name: 'inactive_reason', type: 'text', nullable: true })
  inactiveReason?: string;

  // Church Transfer Info
  @ApiPropertyOptional({ example: 'Igreja Presbiteriana do Brasil - Campinas' })
  @Column({
    name: 'origin_church',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  originChurch?: string;

  @ApiPropertyOptional({
    example: 'Igreja Presbiteriana do Brasil - Rio de Janeiro',
  })
  @Column({
    name: 'transfer_destination_church',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  transferDestinationChurch?: string;

  // Photo
  @ApiPropertyOptional({ example: 'https://example.com/photos/joao.jpg' })
  @Column({ name: 'photo_url', type: 'varchar', length: 500, nullable: true })
  photoUrl?: string;

  // Notes
  @ApiPropertyOptional({ example: 'Membro ativo no ministério de louvor' })
  @Column({ type: 'text', nullable: true })
  notes?: string;

  // LGPD / Privacy
  @ApiProperty({ example: true })
  @Column({ name: 'data_processing_consent', type: 'boolean', default: false })
  dataProcessingConsent!: boolean;

  @ApiPropertyOptional({ example: '2024-01-15T10:30:00Z' })
  @Column({
    name: 'data_processing_consent_date',
    type: 'timestamp with time zone',
    nullable: true,
  })
  dataProcessingConsentDate?: Date;

  @ApiProperty({ example: true })
  @Column({ name: 'public_directory', type: 'boolean', default: true })
  publicDirectory!: boolean;

  // Audit Fields
  @ApiProperty({ example: '2024-01-01T00:00:00Z' })
  @CreateDateColumn({ name: 'created_at', type: 'timestamp with time zone' })
  createdAt!: Date;

  @ApiProperty({ example: '2024-01-15T10:30:00Z' })
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp with time zone' })
  updatedAt!: Date;

  @ApiPropertyOptional({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @Column({ name: 'created_by', type: 'uuid', nullable: true })
  createdBy?: string;

  @ApiPropertyOptional({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @Column({ name: 'updated_by', type: 'uuid', nullable: true })
  updatedBy?: string;

  // Relations (to be added as we create other entities)
  // @OneToMany(() => HouseholdMember, (member) => member.person)
  // householdMembers?: HouseholdMember[];

  // @OneToMany(() => VisitorLog, (log) => log.person)
  // visitorLogs?: VisitorLog[];

  // @OneToMany(() => EcclesiasticalRole, (role) => role.person)
  // ecclesiasticalRoles?: EcclesiasticalRole[];
}
