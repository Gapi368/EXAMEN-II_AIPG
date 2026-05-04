import {
  Injectable,
  ConflictException,
  NotFoundException,
  ForbiddenException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Role } from '../common/enums/role.enum';

@Injectable()
export class UsersService implements OnModuleInit {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  // Crea usuarios iniciales (admin y developer) al iniciar la aplicación
  async onModuleInit() {
    await this.seedInitialUsers();
  }

  private async seedInitialUsers() {
    const adminUsername = process.env.ADMIN_USERNAME || 'admin';
    const developerUsername = process.env.DEVELOPER_USERNAME || 'developer';

    // Crear admin si no existe
    const adminExists = await this.usersRepository.findOne({
      where: { username: adminUsername },
    });

    if (!adminExists) {
      const hashedPassword = await bcrypt.hash(
        process.env.ADMIN_PASSWORD || 'Admin1234!',
        10,
      );
      await this.usersRepository.save({
        nombre: process.env.ADMIN_NOMBRE || 'Administrador',
        username: adminUsername,
        password: hashedPassword,
        role: Role.ADMIN,
      });
      console.log(`✅ Usuario admin creado: ${adminUsername}`);
    }

    // Crear developer si no existe
    const devExists = await this.usersRepository.findOne({
      where: { username: developerUsername },
    });

    if (!devExists) {
      const hashedPassword = await bcrypt.hash(
        process.env.DEVELOPER_PASSWORD || 'Dev1234!',
        10,
      );
      await this.usersRepository.save({
        nombre: process.env.DEVELOPER_NOMBRE || 'Developer',
        username: developerUsername,
        password: hashedPassword,
        role: Role.DEVELOPER,
      });
      console.log(`✅ Usuario developer creado: ${developerUsername}`);
    }
  }

  async create(createUserDto: CreateUserDto): Promise<Omit<User, 'password'>> {
    const { username, password, nombre } = createUserDto;

    // Verificar que el username no esté en uso
    const existingUser = await this.usersRepository.findOne({
      where: { username },
    });

    if (existingUser) {
      throw new ConflictException(
        `El username "${username}" ya está en uso. Por favor elige otro.`,
      );
    }

    // Encriptar contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    // Crear usuario con rol USER por defecto
    const user = this.usersRepository.create({
      nombre,
      username,
      password: hashedPassword,
      role: Role.USER, // Siempre USER, nunca se recibe del request
    });

    const savedUser = await this.usersRepository.save(user);

    // No retornar la contraseña
    const { password: _, ...result } = savedUser;
    return result;
  }

  async findAll(): Promise<Omit<User, 'password'>[]> {
    const users = await this.usersRepository.find({
      select: ['id', 'nombre', 'username', 'role', 'createdAt', 'updatedAt'],
    });
    return users;
  }

  async findOne(id: string): Promise<Omit<User, 'password'>> {
    const user = await this.usersRepository.findOne({
      where: { id },
      select: ['id', 'nombre', 'username', 'role', 'createdAt', 'updatedAt'],
    });

    if (!user) {
      throw new NotFoundException(`Usuario con id "${id}" no encontrado`);
    }

    return user;
  }

  async findByUsername(username: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { username },
      select: ['id', 'nombre', 'username', 'password', 'role'],
    });
  }

  async update(
    id: string,
    updateUserDto: UpdateUserDto,
  ): Promise<Omit<User, 'password'>> {
    const user = await this.usersRepository.findOne({ where: { id } });

    if (!user) {
      throw new NotFoundException(`Usuario con id "${id}" no encontrado`);
    }

    if (updateUserDto.password) {
      updateUserDto.password = await bcrypt.hash(updateUserDto.password, 10);
    }

    await this.usersRepository.update(id, updateUserDto);

    const updated = await this.usersRepository.findOne({
      where: { id },
      select: ['id', 'nombre', 'username', 'role', 'createdAt', 'updatedAt'],
    });

    return updated;
  }

  async remove(id: string): Promise<{ message: string }> {
    const user = await this.usersRepository.findOne({ where: { id } });

    if (!user) {
      throw new NotFoundException(`Usuario con id "${id}" no encontrado`);
    }

    // No permitir eliminar al admin principal
    if (
      user.username === (process.env.ADMIN_USERNAME || 'admin') &&
      user.role === Role.ADMIN
    ) {
      throw new ForbiddenException(
        'No se puede eliminar al administrador principal del sistema',
      );
    }

    await this.usersRepository.remove(user);
    return { message: `Usuario "${user.username}" eliminado exitosamente` };
  }

  async makeAdmin(id: string): Promise<Omit<User, 'password'>> {
    const user = await this.usersRepository.findOne({ where: { id } });

    if (!user) {
      throw new NotFoundException(`Usuario con id "${id}" no encontrado`);
    }

    if (user.role === Role.ADMIN) {
      throw new ConflictException(`El usuario "${user.username}" ya es ADMIN`);
    }

    await this.usersRepository.update(id, { role: Role.ADMIN });

    const updated = await this.usersRepository.findOne({
      where: { id },
      select: ['id', 'nombre', 'username', 'role', 'createdAt', 'updatedAt'],
    });

    return updated;
  }
}
