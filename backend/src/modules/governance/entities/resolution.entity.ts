import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum ResolutionType {
  ADMISSION = 'ADMISSION',
  TRANSFER = 'TRANSFER',
  DISCIPLINE = 'DISCIPLINE',
  FINANCIAL = 'FINANCIAL',
  ADMINISTRATIVE = 'ADMINISTRATIVE',
  DOCTRINAL = 'DOCTRINAL',
  OTHER = 'OTHER',
}
export enum ResolutionStatus {
  DRAFT = 'DRAFT',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  REVOKED = 'REVOKED',
}

@Entity({ schema: 'governance', name: 'resolutions' })
export class Resolution {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ name: 'meeting_id', type: 'uuid' }) meetingId: string;
  @Column({
    name: 'resolution_number',
    type: 'varchar',
    length: 50,
    nullable: true,
  })
  resolutionNumber?: string | null;
  @Column({ type: 'varchar', length: 255 }) title: string;
  @Column({
    name: 'resolution_type',
    type: 'varchar',
    length: 50,
    nullable: true,
  })
  resolutionType?: ResolutionType | null;
  @Column({ type: 'text' }) content: string;
  @Column({ name: 'votes_for', type: 'int', nullable: true }) votesFor?:
    number | null;
  @Column({ name: 'votes_against', type: 'int', nullable: true })
  votesAgainst?: number | null;
  @Column({ name: 'votes_abstention', type: 'int', nullable: true })
  votesAbstention?: number | null;
  @Column({ type: 'varchar', length: 30, default: ResolutionStatus.APPROVED })
  status!: ResolutionStatus;
  @Column({ name: 'is_confidential', type: 'boolean', default: false })
  isConfidential!: boolean;
  @Column({ name: 'confidential_reason', type: 'text', nullable: true })
  confidentialReason?: string | null;
  @Column({ type: 'jsonb', nullable: true }) attachments?: unknown[] | null;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
