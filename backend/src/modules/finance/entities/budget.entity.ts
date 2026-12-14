import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

@Entity({ schema: 'finance', name: 'budgets' })
export class Budget {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty()
  @Column({ name: 'cost_center_id', type: 'uuid' })
  costCenterId!: string;

  @ApiPropertyOptional()
  @Column({ name: 'category_id', type: 'uuid', nullable: true })
  categoryId?: string | null;

  @ApiProperty()
  @Column({ name: 'start_date', type: 'date' })
  startDate!: string;

  @ApiProperty()
  @Column({ name: 'end_date', type: 'date' })
  endDate!: string;

  @ApiProperty({ example: '5000.00' })
  @Column({
    name: 'planned_amount',
    type: 'numeric',
    precision: 15,
    scale: 2,
  })
  plannedAmount!: string;

  @ApiProperty()
  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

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
