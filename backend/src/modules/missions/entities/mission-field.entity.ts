import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum FieldType {
  NATIONAL = 'NATIONAL',
  INTERNATIONAL = 'INTERNATIONAL',
}

@Entity({ schema: 'missions', name: 'fields' })
export class MissionField {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ type: 'varchar', length: 255 }) name: string;
  @Column({ name: 'field_type', type: 'varchar', length: 20 })
  fieldType!: FieldType;
  @Column({ type: 'varchar', length: 100, nullable: true }) country?:
    string | null;
  @Column({ type: 'varchar', length: 255, nullable: true }) region?:
    string | null;
  @Column({ type: 'varchar', length: 255, nullable: true }) agency?:
    string | null;
  @Column({ name: 'is_sensitive_location', type: 'boolean', default: false })
  isSensitiveLocation!: boolean;
  @Column({ type: 'text', nullable: true }) notes?: string | null;
  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
