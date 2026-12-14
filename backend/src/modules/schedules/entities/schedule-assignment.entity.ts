import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum AssignmentStatus {
  ASSIGNED = 'ASSIGNED',
  CONFIRMED = 'CONFIRMED',
  DECLINED = 'DECLINED',
  COMPLETED = 'COMPLETED',
  ABSENT = 'ABSENT',
  REPLACED = 'REPLACED',
}

@Entity({ schema: 'schedules', name: 'schedule_assignments' })
export class ScheduleAssignment {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ name: 'schedule_id', type: 'uuid' }) scheduleId: string;
  @Column({ name: 'person_id', type: 'uuid' }) personId: string;
  @Column({
    name: 'assignment_status',
    type: 'varchar',
    length: 30,
    default: AssignmentStatus.ASSIGNED,
  })
  assignmentStatus!: AssignmentStatus;
  @Column({ name: 'replaced_by', type: 'uuid', nullable: true }) replacedBy?:
    string | null;
  @Column({ name: 'replacement_reason', type: 'text', nullable: true })
  replacementReason?: string | null;
  @Column({ name: 'notified_at', type: 'timestamptz', nullable: true })
  notifiedAt?: Date | null;
  @Column({ name: 'confirmed_at', type: 'timestamptz', nullable: true })
  confirmedAt?: Date | null;
  @Column({ type: 'text', nullable: true }) notes?: string | null;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
