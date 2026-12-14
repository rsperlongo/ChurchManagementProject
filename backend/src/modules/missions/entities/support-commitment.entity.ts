import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum CommitmentStatus {
  ACTIVE = 'ACTIVE',
  PAUSED = 'PAUSED',
  COMPLETED = 'COMPLETED',
}

@Entity({ schema: 'missions', name: 'support_commitments' })
export class SupportCommitment {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ name: 'missionary_id', type: 'uuid' }) missionaryId: string;
  @Column({ name: 'cost_center_id', type: 'uuid' }) costCenterId: string;
  @Column({ name: 'monthly_amount', type: 'numeric', precision: 15, scale: 2 })
  monthlyAmount!: string;
  @Column({ type: 'varchar', length: 3, default: 'BRL' }) currency: string;
  @Column({ name: 'start_date', type: 'date' }) startDate: string;
  @Column({ name: 'end_date', type: 'date', nullable: true }) endDate?:
    string | null;
  @Column({ type: 'varchar', length: 20, default: CommitmentStatus.ACTIVE })
  status!: CommitmentStatus;
  @Column({ type: 'text', nullable: true }) notes?: string | null;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
  @Column({ name: 'created_by', type: 'uuid', nullable: true }) createdBy?:
    string | null;
  @Column({ name: 'updated_by', type: 'uuid', nullable: true }) updatedBy?:
    string | null;
}
