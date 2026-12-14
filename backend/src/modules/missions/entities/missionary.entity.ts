import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum MissionaryType {
  INDIVIDUAL = 'INDIVIDUAL',
  COUPLE = 'COUPLE',
  FAMILY = 'FAMILY',
}
export enum MissionaryStatus {
  ACTIVE = 'ACTIVE',
  PAUSED = 'PAUSED',
  COMPLETED = 'COMPLETED',
}

@Entity({ schema: 'missions', name: 'missionaries' })
export class Missionary {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ name: 'person_id', type: 'uuid', nullable: true }) personId?:
    string | null;
  @Column({ name: 'field_id', type: 'uuid', nullable: true }) fieldId?:
    string | null;
  @Column({ name: 'display_name', type: 'varchar', length: 255 })
  displayName!: string;
  @Column({ name: 'missionary_type', type: 'varchar', length: 20 })
  missionaryType!: MissionaryType;
  @Column({ type: 'varchar', length: 20, default: MissionaryStatus.ACTIVE })
  status!: MissionaryStatus;
  @Column({ name: 'agency_name', type: 'varchar', length: 255, nullable: true })
  agencyName?: string | null;
  @Column({
    name: 'public_email',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  publicEmail?: string | null;
  @Column({ name: 'public_phone', type: 'varchar', length: 30, nullable: true })
  publicPhone?: string | null;
  @Column({ name: 'is_sensitive', type: 'boolean', default: false })
  isSensitive!: boolean;
  @Column({ type: 'text', nullable: true }) notes?: string | null;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
