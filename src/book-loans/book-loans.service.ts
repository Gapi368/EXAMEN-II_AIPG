import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BookLoan } from './entities/book-loan.entity';
import { CreateBookLoanDto } from './dto/create-book-loan.dto';
import { UpdateBookLoanDto } from './dto/update-book-loan.dto';
import { MembersService } from '../members/members.service';
import { BooksService } from '../books/books.service';

@Injectable()
export class BookLoansService {
  constructor(
    @InjectRepository(BookLoan)
    private readonly loansRepository: Repository<BookLoan>,
    private readonly membersService: MembersService,
    private readonly booksService: BooksService,
  ) {}

  async create(dto: CreateBookLoanDto): Promise<BookLoan> {
    // Verificar que el miembro existe
    await this.membersService.findOne(dto.membershipId);
    // Verificar que los libros existen
    const books = await this.booksService.findByIds(dto.bookIds);

    const loan = this.loansRepository.create({
      membershipId: dto.membershipId,
      issueDate: dto.issueDate,
      dueDate: dto.dueDate,
      returnDate: dto.returnDate || null,
      books,
    });
    return this.loansRepository.save(loan);
  }

  async findAll(): Promise<BookLoan[]> {
    return this.loansRepository.find({ relations: ['member', 'books'] });
  }

  async findOne(id: number): Promise<BookLoan> {
    const loan = await this.loansRepository.findOne({
      where: { loanId: id },
      relations: ['member', 'books'],
    });
    if (!loan) throw new NotFoundException(`Préstamo con ID ${id} no encontrado`);
    return loan;
  }

  async findByMember(membershipId: number): Promise<BookLoan[]> {
    await this.membersService.findOne(membershipId);
    return this.loansRepository.find({
      where: { membershipId },
      relations: ['member', 'books'],
    });
  }

  async update(id: number, dto: UpdateBookLoanDto): Promise<BookLoan> {
    const loan = await this.findOne(id);
    if (dto.bookIds) {
      loan.books = await this.booksService.findByIds(dto.bookIds);
    }
    const { bookIds, ...rest } = dto;
    Object.assign(loan, rest);
    return this.loansRepository.save(loan);
  }

  async remove(id: number): Promise<{ message: string }> {
    const loan = await this.findOne(id);
    await this.loansRepository.remove(loan);
    return { message: `Préstamo #${id} eliminado exitosamente` };
  }
}
