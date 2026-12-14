import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum TransactionType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE',
  TRANSFER = 'TRANSFER',
}

export enum PaymentMethod {
  CASH = 'CASH',
  CHECK = 'CHECK',
  DEBIT_CARD = 'DEBIT_CARD',
  CREDIT_CARD = 'CREDIT_CARD',
  PIX = 'PIX',
  BANK_TRANSFER = 'BANK_TRANSFER',
  BANK_SLIP = 'BANK_SLIP',
  OTHER = 'OTHER',
}

export enum TransactionStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  REVERSED = 'REVERSED',
}

@Entity({ schema: 'finance', name: 'transactions' })
export class Transaction {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ enum: TransactionType })
  @Column({ name: 'transaction_type', type: 'varchar', length: 20 })
  transactionType!: TransactionType;

  @ApiProperty()
  @Column({ name: 'transaction_date', type: 'date' })
  transactionDate!: string;

  @ApiPropertyOptional()
  @Column({
    name: 'transaction_time',
    type: 'time',
    default: () => 'CURRENT_TIME',
  })
  transactionTime!: string;

  @ApiPropertyOptional()
  @Column({ name: 'competence_date', type: 'date', nullable: true })
  competenceDate?: string | null;

  @ApiProperty({ example: '125.50' })
  @Column({ type: 'numeric', precision: 15, scale: 2 })
  amount!: string;

  @ApiProperty()
  @Column({ name: 'account_id', type: 'uuid' })
  accountId!: string;

  @ApiPropertyOptional()
  @Column({ name: 'destination_account_id', type: 'uuid', nullable: true })
  destinationAccountId?: string | null;

  @ApiPropertyOptional()
  @Column({ name: 'category_id', type: 'uuid', nullable: true })
  categoryId?: string | null;

  @ApiProperty()
  @Column({ name: 'cost_center_id', type: 'uuid' })
  costCenterId!: string;

  @ApiPropertyOptional()
  @Column({ name: 'person_id', type: 'uuid', nullable: true })
  personId?: string | null;

  @ApiProperty()
  @Column({ type: 'varchar', length: 500 })
  description!: string;

  @ApiPropertyOptional()
  @Column({ type: 'text', nullable: true })
  notes?: string | null;

  @ApiPropertyOptional()
  @Column({
    name: 'document_number',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  documentNumber?: string | null;

  @ApiPropertyOptional()
  @Column({ name: 'receipt_url', type: 'varchar', length: 500, nullable: true })
  receiptUrl?: string | null;

  @ApiPropertyOptional({ enum: PaymentMethod })
  @Column({
    name: 'payment_method',
    type: 'varchar',
    length: 30,
    nullable: true,
  })
  paymentMethod?: PaymentMethod | null;

  @ApiProperty()
  @Column({ name: 'is_recurring', type: 'boolean', default: false })
  isRecurring!: boolean;

  @ApiPropertyOptional()
  @Column({ name: 'recurrence_id', type: 'uuid', nullable: true })
  recurrenceId?: string | null;

  @ApiProperty({ enum: TransactionStatus })
  @Column({
    type: 'varchar',
    length: 30,
    default: TransactionStatus.COMPLETED,
  })
  status!: TransactionStatus;

  @ApiProperty()
  @Column({ type: 'boolean', default: false })
  reconciled!: boolean;

  @ApiPropertyOptional()
  @Column({ name: 'reconciled_at', type: 'timestamptz', nullable: true })
  reconciledAt?: Date | null;

  @ApiPropertyOptional()
  @Column({ name: 'reconciled_by', type: 'uuid', nullable: true })
  reconciledBy?: string | null;

  @ApiProperty()
  @Column({ name: 'is_sensitive', type: 'boolean', default: false })
  isSensitive!: boolean;

  @ApiProperty()
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @ApiProperty()
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;

  @ApiPropertyOptional()
  @Column({ name: 'created_by', type: 'uuid', nullable: true })
  createdBy?: string | null;

  @ApiPropertyOptional()
  @Column({ name: 'updated_by', type: 'uuid', nullable: true })
  updatedBy?: string | null;
}
