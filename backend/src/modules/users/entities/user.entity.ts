import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Exclude } from 'class-transformer';

export enum UserRole {
  ADMIN = 'ADMIN',
  USER = 'USER',
}

export enum UserStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
}

@Entity({ schema: 'public', name: 'users' })
export class User {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Authentication
  @ApiProperty({ example: 'joao.silva' })
  @Column({ type: 'varchar', length: 100, unique: true })
  username!: string;

  @ApiProperty({ example: 'joao@email.com' })
  @Column({ type: 'varchar', length: 255, unique: true })
  email!: string;

  @Exclude() // Never expose password in responses
  @Column({ type: 'varchar', length: 255 })
  password!: string;

  // Personal Info (linked to Person entity)
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @Column({ name: 'person_id', type: 'uuid', nullable: true })
  personId?: string;

  // Role & Permissions
  @ApiProperty({ enum: UserRole, example: UserRole.USER })
  @Column({ type: 'varchar', length: 20, default: UserRole.USER })
  role!: UserRole;

  @ApiProperty({ enum: UserStatus, example: UserStatus.ACTIVE })
  @Column({ type: 'varchar', length: 20, default: UserStatus.ACTIVE })
  status!: UserStatus;

  // Session Management
  @ApiPropertyOptional({ example: 'refresh-token-hash' })
  @Exclude()
  @Column({
    name: 'refresh_token',
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  refreshToken?: string | null;

  @ApiPropertyOptional({ example: '2024-01-15T10:30:00Z' })
  @Column({
    name: 'last_login_at',
    type: 'timestamp with time zone',
    nullable: true,
  })
  lastLoginAt?: Date;

  @ApiPropertyOptional({ example: '192.168.1.1' })
  @Column({
    name: 'last_login_ip',
    type: 'varchar',
    length: 45,
    nullable: true,
  })
  lastLoginIp?: string;

  // Password Reset
  @Exclude()
  @Column({ name: 'reset_token', type: 'varchar', length: 255, nullable: true })
  resetToken?: string;

  @Column({
    name: 'reset_token_expires',
    type: 'timestamp with time zone',
    nullable: true,
  })
  resetTokenExpires?: Date;

  // Email Verification
  @ApiProperty({ example: false })
  @Column({ name: 'email_verified', type: 'boolean', default: false })
  emailVerified!: boolean;

  @Column({
    name: 'verification_token',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  verificationToken?: string;

  // Audit
  @ApiProperty({ example: '2024-01-01T00:00:00Z' })
  @CreateDateColumn({ name: 'created_at', type: 'timestamp with time zone' })
  createdAt: Date;

  @ApiProperty({ example: '2024-01-15T10:30:00Z' })
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp with time zone' })
  updatedAt: Date;

  @ApiPropertyOptional({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @Column({ name: 'created_by', type: 'uuid', nullable: true })
  createdBy?: string;

  @ApiPropertyOptional({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @Column({ name: 'updated_by', type: 'uuid', nullable: true })
  updatedBy?: string;

  // Relations
  // @ManyToOne(() => Person, { nullable: true })
  // @JoinColumn({ name: 'person_id' })
  // person?: Person;
}
