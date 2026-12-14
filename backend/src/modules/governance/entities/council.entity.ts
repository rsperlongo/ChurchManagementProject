import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum CouncilType {
  CHURCH_COUNCIL = 'CHURCH_COUNCIL',
  DEACON_BOARD = 'DEACON_BOARD',
  PRESBYTERY = 'PRESBYTERY',
  SYNOD = 'SYNOD',
  OTHER = 'OTHER',
}

@Entity({ schema: 'governance', name: 'councils' })
export class Council {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ type: 'varchar', length: 255 }) name: string;
  @Column({ name: 'council_type', type: 'varchar', length: 50 })
  councilType!: CouncilType;
  @Column({ type: 'text', nullable: true }) description?: string | null;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
