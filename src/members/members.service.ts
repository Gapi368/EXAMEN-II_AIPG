import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Member } from './entities/member.entity';
import { CreateMemberDto } from './dto/create-member.dto';
import { UpdateMemberDto } from './dto/update-member.dto';

@Injectable()
export class MembersService {
  constructor(
    @InjectRepository(Member)
    private readonly membersRepository: Repository<Member>,
  ) {}

  async create(dto: CreateMemberDto): Promise<Member> {
    const existing = await this.membersRepository.findOne({ where: { email: dto.email } });
    if (existing) {
      throw new ConflictException(`Ya existe un miembro con el email "${dto.email}"`);
    }
    const member = this.membersRepository.create(dto);
    return this.membersRepository.save(member);
  }

  async findAll(): Promise<Member[]> {
    return this.membersRepository.find({ relations: ['bookLoans', 'payments'] });
  }

  async findOne(id: number): Promise<Member> {
    const member = await this.membersRepository.findOne({
      where: { membershipId: id },
      relations: ['bookLoans', 'payments'],
    });
    if (!member) throw new NotFoundException(`Miembro con ID ${id} no encontrado`);
    return member;
  }

  async update(id: number, dto: UpdateMemberDto): Promise<Member> {
    const member = await this.findOne(id);
    if (dto.email && dto.email !== member.email) {
      const existing = await this.membersRepository.findOne({ where: { email: dto.email } });
      if (existing) throw new ConflictException(`El email "${dto.email}" ya está en uso`);
    }
    Object.assign(member, dto);
    return this.membersRepository.save(member);
  }

  async remove(id: number): Promise<{ message: string }> {
    const member = await this.findOne(id);
    await this.membersRepository.remove(member);
    return { message: `Miembro "${member.fullName}" eliminado exitosamente` };
  }
}
