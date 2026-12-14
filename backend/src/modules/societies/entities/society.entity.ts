import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum SocietyType {
  SAF = 'SAF',
  UMP = 'UMP',
  UPA = 'UPA',
  UCP = 'UCP',
  OTHER = 'OTHER',
}

@Entity({ schema: 'societies', name: 'societies' })
export class Society {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ type: 'varchar', length: 20, unique: true }) code: string;
  @Column({ type: 'varchar', length: 255 }) name: string;
  @Column({ name: 'society_type', type: 'varchar', length: 20 })
  societyType!: SocietyType;
  @Column({ type: 'text', nullable: true }) description?: string | null;
  @Column({ name: 'cost_center_id', type: 'uuid', nullable: true })
  costCenterId?: string | null;
  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
