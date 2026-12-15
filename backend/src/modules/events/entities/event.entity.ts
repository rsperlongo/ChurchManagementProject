import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum EventScope {
  CHURCH = 'CHURCH',
  RECANTO = 'RECANTO',
}
export enum EventType {
  WORSHIP_SERVICE = 'WORSHIP_SERVICE',
  PRAYER_MEETING = 'PRAYER_MEETING',
  BIBLE_STUDY = 'BIBLE_STUDY',
  RETREAT = 'RETREAT',
  CONFERENCE = 'CONFERENCE',
  WEDDING = 'WEDDING',
  FUNERAL = 'FUNERAL',
  BAPTISM_SERVICE = 'BAPTISM_SERVICE',
  COMMUNION = 'COMMUNION',
  SPECIAL_EVENT = 'SPECIAL_EVENT',
  OTHER = 'OTHER',
}
export enum EventStatus {
  DRAFT = 'DRAFT',
  SCHEDULED = 'SCHEDULED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

@Entity({ schema: 'events', name: 'events' })
export class ChurchEvent {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ name: 'event_scope', type: 'varchar', length: 20 })
  eventScope!: EventScope;
  @Column({ type: 'varchar', length: 255 }) name: string;
  @Column({ type: 'text', nullable: true }) description?: string | null;
  @Column({ name: 'event_type', type: 'varchar', length: 50, nullable: true })
  eventType?: EventType | null;
  @Column({ name: 'start_date', type: 'date' }) startDate: string;
  @Column({ name: 'end_date', type: 'date', nullable: true }) endDate?:
    string | null;
  @Column({ name: 'start_time', type: 'time', nullable: true }) startTime?:
    string | null;
  @Column({ name: 'end_time', type: 'time', nullable: true }) endTime?:
    string | null;
  @Column({ type: 'varchar', length: 255, nullable: true }) location?:
    string | null;
  @Column({ type: 'text', nullable: true }) address?: string | null;
  @Column({ name: 'max_participants', type: 'int', nullable: true })
  maxParticipants?: number | null;
  @Column({ name: 'requires_registration', type: 'boolean', default: false })
  requiresRegistration!: boolean;
  @Column({ name: 'registration_deadline', type: 'date', nullable: true })
  registrationDeadline?: string | null;
  @Column({ name: 'has_fee', type: 'boolean', default: false })
  hasFee!: boolean;
  @Column({
    name: 'fee_amount',
    type: 'numeric',
    precision: 10,
    scale: 2,
    nullable: true,
  })
  feeAmount?: string | null;
  @Column({ name: 'cost_center_id', type: 'uuid', nullable: true })
  costCenterId?: string | null;
  @Column({ name: 'organizer_id', type: 'uuid', nullable: true }) organizerId?:
    string | null;
  @Column({ type: 'varchar', length: 30, default: EventStatus.SCHEDULED })
  status!: EventStatus;
  @Column({ name: 'is_public', type: 'boolean', default: true })
  isPublic!: boolean;
  @Column({ name: 'published_at', type: 'timestamptz', nullable: true })
  publishedAt?: Date | null;
  @Column({
    name: 'banner_url',
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  bannerUrl?: string | null;
  @Column({ type: 'jsonb', nullable: true }) attachments?: unknown[] | null;
  @Column({ type: 'text', nullable: true }) notes?: string | null;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
  @Column({ name: 'created_by', type: 'uuid', nullable: true }) createdBy?:
    string | null;
  @Column({ name: 'updated_by', type: 'uuid', nullable: true }) updatedBy?:
    string | null;
}
