import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum ScheduleStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

@Entity({ schema: 'schedules', name: 'schedules' })
export class ServiceSchedule {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ name: 'department_id', type: 'uuid' }) departmentId: string;
  @Column({ name: 'event_id', type: 'uuid', nullable: true }) eventId?:
    string | null;
  @Column({ name: 'schedule_date', type: 'date' }) scheduleDate: string;
  @Column({ name: 'start_time', type: 'time', nullable: true }) startTime?:
    string | null;
  @Column({ name: 'end_time', type: 'time', nullable: true }) endTime?:
    string | null;
  @Column({ type: 'varchar', length: 255 }) title: string;
  @Column({ type: 'text', nullable: true }) description?: string | null;
  @Column({ name: 'required_people', type: 'int', default: 1 })
  requiredPeople!: number;
  @Column({ type: 'varchar', length: 30, default: ScheduleStatus.DRAFT })
  status!: ScheduleStatus;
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
