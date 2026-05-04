import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BookLoansService } from './book-loans.service';
import { BookLoansController } from './book-loans.controller';
import { BookLoan } from './entities/book-loan.entity';
import { MembersModule } from '../members/members.module';
import { BooksModule } from '../books/books.module';

@Module({
  imports: [TypeOrmModule.forFeature([BookLoan]), MembersModule, BooksModule],
  controllers: [BookLoansController],
  providers: [BookLoansService],
  exports: [BookLoansService],
})
export class BookLoansModule {}
