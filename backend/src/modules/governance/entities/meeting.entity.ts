import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum MeetingType {
  ORDINARY = 'ORDINARY',
  EXTRAORDINARY = 'EXTRAORDINARY',
  EMERGENCY = 'EMERGENCY',
}
export enum MeetingStatus {
  SCHEDULED = 'SCHEDULED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

@Entity({ schema: 'governance', name: 'meetings' })
export class Meeting {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ name: 'council_id', type: 'uuid' }) councilId!: string;
  @Column({ name: 'meeting_number', type: 'int', nullable: true })
  meetingNumber?: number | null;
  @Column({ name: 'meeting_date', type: 'date' }) meetingDate!: string;
  @Column({ name: 'meeting_time', type: 'time', nullable: true }) meetingTime?:
    string | null;
  @Column({ type: 'varchar', length: 255, nullable: true }) location?:
    string | null;
  @Column({ name: 'meeting_type', type: 'varchar', length: 50, nullable: true })
  meetingType?: MeetingType | null;
  @Column({ type: 'varchar', length: 30, default: MeetingStatus.SCHEDULED })
  status!: MeetingStatus;
  @Column({ name: 'presided_by', type: 'uuid', nullable: true }) presidedBy?:
    string | null;
  @Column({ type: 'uuid', nullable: true }) secretary?: string | null;
  @Column({ type: 'text', nullable: true }) agenda?: string | null;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
