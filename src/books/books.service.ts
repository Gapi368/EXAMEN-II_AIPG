import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Book } from './entities/book.entity';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';

@Injectable()
export class BooksService {
  constructor(
    @InjectRepository(Book)
    private readonly booksRepository: Repository<Book>,
  ) {}

  async create(dto: CreateBookDto): Promise<Book> {
    const existing = await this.booksRepository.findOne({ where: { isbn: dto.isbn } });
    if (existing) throw new ConflictException(`Ya existe un libro con ISBN "${dto.isbn}"`);
    const book = this.booksRepository.create(dto);
    return this.booksRepository.save(book);
  }

  async findAll(): Promise<Book[]> {
    return this.booksRepository.find();
  }

  async findOne(id: number): Promise<Book> {
    const book = await this.booksRepository.findOne({ where: { bookId: id } });
    if (!book) throw new NotFoundException(`Libro con ID ${id} no encontrado`);
    return book;
  }

  async update(id: number, dto: UpdateBookDto): Promise<Book> {
    const book = await this.findOne(id);
    if (dto.isbn && dto.isbn !== book.isbn) {
      const existing = await this.booksRepository.findOne({ where: { isbn: dto.isbn } });
      if (existing) throw new ConflictException(`El ISBN "${dto.isbn}" ya está en uso`);
    }
    Object.assign(book, dto);
    return this.booksRepository.save(book);
  }

  async remove(id: number): Promise<{ message: string }> {
    const book = await this.findOne(id);
    await this.booksRepository.remove(book);
    return { message: `Libro "${book.bookName}" eliminado exitosamente` };
  }

  async findByIds(ids: number[]): Promise<Book[]> {
    const books: Book[] = [];
    for (const id of ids) {
      books.push(await this.findOne(id));
    }
    return books;
  }
}
