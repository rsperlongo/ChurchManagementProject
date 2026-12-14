import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum AccountType {
  BANK_ACCOUNT = 'BANK_ACCOUNT',
  CASH = 'CASH',
  INVESTMENT = 'INVESTMENT',
  OTHER = 'OTHER',
}

@Entity({ schema: 'finance', name: 'accounts' })
export class Account {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty()
  @Column({ type: 'varchar', length: 255 })
  name: string;

  @ApiProperty({ enum: AccountType })
  @Column({ name: 'account_type', type: 'varchar', length: 30 })
  accountType!: AccountType;

  @ApiPropertyOptional()
  @Column({ name: 'bank_name', type: 'varchar', length: 100, nullable: true })
  bankName?: string | null;

  @ApiPropertyOptional()
  @Column({ name: 'bank_code', type: 'varchar', length: 10, nullable: true })
  bankCode?: string | null;

  @ApiPropertyOptional()
  @Column({ type: 'varchar', length: 20, nullable: true })
  agency?: string | null;

  @ApiPropertyOptional()
  @Column({
    name: 'account_number',
    type: 'varchar',
    length: 30,
    nullable: true,
  })
  accountNumber?: string | null;

  @ApiPropertyOptional()
  @Column({ name: 'cost_center_id', type: 'uuid', nullable: true })
  costCenterId?: string | null;

  @ApiProperty({ example: '50000.00' })
  @Column({
    name: 'initial_balance',
    type: 'numeric',
    precision: 15,
    scale: 2,
    default: 0,
  })
  initialBalance!: string | null;

  @ApiPropertyOptional()
  @Column({ name: 'initial_balance_date', type: 'date', nullable: true })
  initialBalanceDate?: string | null;

  @ApiProperty()
  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  @ApiPropertyOptional()
  @Column({ type: 'text', nullable: true })
  notes?: string | null;

  @ApiProperty()
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @ApiProperty()
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
