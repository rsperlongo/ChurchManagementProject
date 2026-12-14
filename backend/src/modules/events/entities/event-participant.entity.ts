import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum RegistrationStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  WAITLIST = 'WAITLIST',
  CANCELLED = 'CANCELLED',
  NO_SHOW = 'NO_SHOW',
}
export enum PaymentStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  PARTIAL = 'PARTIAL',
  REFUNDED = 'REFUNDED',
  WAIVED = 'WAIVED',
}

@Entity({ schema: 'events', name: 'participants' })
export class EventParticipant {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ name: 'event_id', type: 'uuid' }) eventId: string;
  @Column({ name: 'person_id', type: 'uuid', nullable: true }) personId?:
    string | null;
  @Column({
    name: 'external_name',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  externalName?: string | null;
  @Column({
    name: 'external_email',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  externalEmail?: string | null;
  @Column({
    name: 'external_phone',
    type: 'varchar',
    length: 20,
    nullable: true,
  })
  externalPhone?: string | null;
  @Column({ name: 'external_cpf', type: 'varchar', length: 14, nullable: true })
  externalCpf?: string | null;
  @CreateDateColumn({ name: 'registration_date', type: 'timestamptz' })
  registrationDate!: Date;
  @Column({
    name: 'registration_status',
    type: 'varchar',
    length: 30,
    default: RegistrationStatus.PENDING,
  })
  registrationStatus!: RegistrationStatus;
  @Column({
    name: 'payment_status',
    type: 'varchar',
    length: 30,
    default: PaymentStatus.PENDING,
  })
  paymentStatus!: PaymentStatus;
  @Column({
    name: 'amount_paid',
    type: 'numeric',
    precision: 10,
    scale: 2,
    nullable: true,
  })
  amountPaid?: string | null;
  @Column({ name: 'payment_date', type: 'date', nullable: true }) paymentDate?:
    string | null;
  @Column({
    name: 'payment_method',
    type: 'varchar',
    length: 30,
    nullable: true,
  })
  paymentMethod?: string | null;
  @Column({ name: 'checked_in', type: 'boolean', default: false })
  checkedIn!: boolean;
  @Column({ name: 'check_in_time', type: 'timestamptz', nullable: true })
  checkInTime?: Date | null;
  @Column({ type: 'text', nullable: true }) notes?: string | null;
  @Column({ name: 'special_needs', type: 'text', nullable: true })
  specialNeeds?: string | null;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
