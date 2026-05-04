import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  ManyToMany,
  JoinTable,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Member } from '../../members/entities/member.entity';
import { Book } from '../../books/entities/book.entity';

@Entity('book_loans')
export class BookLoan {
  @PrimaryGeneratedColumn()
  loanId: number;

  @Column({ type: 'date' })
  issueDate: string;

  @Column({ type: 'date' })
  dueDate: string;

  @Column({ type: 'date', nullable: true })
  returnDate: string;

  // Relación "take": 1 Member → M BookLoans
  @ManyToOne(() => Member, (member) => member.bookLoans, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'membershipId' })
  member: Member;

  @Column()
  membershipId: number;

  // Relación "has": M BookLoans → N Books
  @ManyToMany(() => Book, (book) => book.bookLoans, { eager: true })
  @JoinTable({
    name: 'book_loan_books',
    joinColumn: { name: 'loanId', referencedColumnName: 'loanId' },
    inverseJoinColumn: { name: 'bookId', referencedColumnName: 'bookId' },
  })
  books: Book[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
