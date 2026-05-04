import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { BookLoan } from '../../book-loans/entities/book-loan.entity';
import { Payment } from '../../payments/entities/payment.entity';

@Entity('members')
export class Member {
  @PrimaryGeneratedColumn()
  membershipId: number;

  @Column({ type: 'varchar', length: 100 })
  fullName: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  contactNo: string;

  @Column({ type: 'text', nullable: true })
  address: string;

  @Column({ type: 'date', nullable: true })
  dob: string;

  // Un miembro puede tener muchos préstamos (1 → M)
  @OneToMany(() => BookLoan, (loan) => loan.member, { cascade: true })
  bookLoans: BookLoan[];

  // Un miembro puede hacer muchos pagos (1 → M via "make")
  @OneToMany(() => Payment, (payment) => payment.member, { cascade: true })
  payments: Payment[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
