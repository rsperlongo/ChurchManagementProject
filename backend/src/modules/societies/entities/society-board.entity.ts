import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ schema: 'societies', name: 'boards' })
export class SocietyBoard {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ name: 'society_id', type: 'uuid' }) societyId: string;
  @Column({ name: 'term_start', type: 'date' }) termStart: string;
  @Column({ name: 'term_end', type: 'date', nullable: true }) termEnd?:
    string | null;
  @Column({ name: 'president_id', type: 'uuid', nullable: true }) presidentId?:
    string | null;
  @Column({ name: 'vice_president_id', type: 'uuid', nullable: true })
  vicePresidentId?: string | null;
  @Column({ name: 'secretary_id', type: 'uuid', nullable: true }) secretaryId?:
    string | null;
  @Column({ name: 'treasurer_id', type: 'uuid', nullable: true }) treasurerId?:
    string | null;
  @Column({ name: 'presbyter_counselor_id', type: 'uuid', nullable: true })
  presbyterCounselorId?: string | null;
  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
