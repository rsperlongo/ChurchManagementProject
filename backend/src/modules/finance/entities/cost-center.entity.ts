import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum CostCenterType {
  CHURCH_HQ = 'CHURCH_HQ',
  RECANTO = 'RECANTO',
  DEACON_BOARD = 'DEACON_BOARD',
  MISSION = 'MISSION',
  MISSOES = 'MISSOES',
  IGREJA_SEDE = 'IGREJA_SEDE',
  SOCIEDADES_INTERNAS = 'SOCIEDADES_INTERNAS',
  EDUCATION = 'EDUCATION',
  OTHER = 'OTHER',
}

@Entity({ schema: 'finance', name: 'cost_centers' })
export class CostCenter {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty()
  @Column({ type: 'varchar', length: 20, unique: true })
  code: string;

  @ApiProperty()
  @Column({ type: 'varchar', length: 255 })
  name: string;

  @ApiProperty({ enum: CostCenterType })
  @Column({ name: 'center_type', type: 'varchar', length: 50 })
  centerType!: CostCenterType;

  @ApiPropertyOptional()
  @Column({ type: 'text', nullable: true })
  description?: string | null;

  @ApiPropertyOptional()
  @Column({ name: 'parent_id', type: 'uuid', nullable: true })
  parentId?: string | null;

  @ApiProperty()
  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  @ApiProperty()
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @ApiProperty()
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
