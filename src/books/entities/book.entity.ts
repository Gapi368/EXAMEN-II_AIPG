import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { BookLoan } from '../../book-loans/entities/book-loan.entity';

@Entity('books')
export class Book {
  @PrimaryGeneratedColumn()
  bookId: number;

  @Column({ type: 'varchar', length: 13, unique: true })
  isbn: string;

  @Column({ type: 'varchar', length: 200 })
  bookName: string;

  @Column({ type: 'varchar', length: 100 })
  authorName: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  edition: string;

  @Column({ type: 'int', default: 1 })
  libraryCopyNo: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  price: number;

  // Un libro puede estar en muchos préstamos)
  @ManyToMany(() => BookLoan, (loan) => loan.books)
  bookLoans: BookLoan[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
