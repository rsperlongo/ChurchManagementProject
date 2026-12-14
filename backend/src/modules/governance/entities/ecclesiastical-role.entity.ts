import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum EcclesiasticalRoleType {
  SENIOR_PASTOR = 'SENIOR_PASTOR',
  ASSISTANT_PASTOR = 'ASSISTANT_PASTOR',
  ELDER = 'ELDER',
  DEACON = 'DEACON',
  MISSIONARY = 'MISSIONARY',
  EVANGELIST = 'EVANGELIST',
  MUSIC_LEADER = 'MUSIC_LEADER',
  SECRETARY = 'SECRETARY',
  TREASURER = 'TREASURER',
}

@Entity({ schema: 'governance', name: 'ecclesiastical_roles' })
export class EcclesiasticalRole {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ name: 'person_id', type: 'uuid' }) personId: string;
  @Column({ name: 'role_type', type: 'varchar', length: 50 })
  roleType!: EcclesiasticalRoleType;
  @Column({ name: 'start_date', type: 'date' }) startDate: string;
  @Column({ name: 'end_date', type: 'date', nullable: true }) endDate?:
    string | null;
  @Column({ name: 'ordination_date', type: 'date', nullable: true })
  ordinationDate?: string | null;
  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;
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
