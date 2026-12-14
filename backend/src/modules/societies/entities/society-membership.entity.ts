import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum SocietyMembershipType {
  ACTIVE = 'ACTIVE',
  COOPERATING = 'COOPERATING',
  INACTIVE = 'INACTIVE',
}

@Entity({ schema: 'societies', name: 'memberships' })
export class SocietyMembership {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ name: 'society_id', type: 'uuid' }) societyId: string;
  @Column({ name: 'person_id', type: 'uuid' }) personId: string;
  @Column({
    name: 'membership_type',
    type: 'varchar',
    length: 20,
    default: SocietyMembershipType.ACTIVE,
  })
  membershipType!: SocietyMembershipType;
  @Column({ name: 'start_date', type: 'date' }) startDate: string;
  @Column({ name: 'end_date', type: 'date', nullable: true }) endDate?:
    string | null;
  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;
  @Column({ type: 'text', nullable: true }) notes?: string | null;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
