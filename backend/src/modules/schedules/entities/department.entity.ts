import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum DepartmentType {
  DEACON_BOARD = 'DEACON_BOARD',
  SUNDAY_SCHOOL = 'SUNDAY_SCHOOL',
  WELCOME_TEAM = 'WELCOME_TEAM',
  WORSHIP = 'WORSHIP',
  MULTIMEDIA = 'MULTIMEDIA',
  SECURITY = 'SECURITY',
  PARKING = 'PARKING',
  CHILDCARE = 'CHILDCARE',
  KITCHEN = 'KITCHEN',
  CLEANING = 'CLEANING',
  OTHER = 'OTHER',
}

@Entity({ schema: 'schedules', name: 'departments' })
export class Department {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ type: 'varchar', length: 20, unique: true }) code!: string;
  @Column({ type: 'varchar', length: 255 }) name!: string;
  @Column({ name: 'department_type', type: 'varchar', length: 50 })
  departmentType!: DepartmentType;
  @Column({ type: 'text', nullable: true }) description?: string | null;
  @Column({ name: 'leader_id', type: 'uuid', nullable: true }) leaderId?:
    string | null;
  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
