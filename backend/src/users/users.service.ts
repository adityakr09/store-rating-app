import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User, UserRole } from './entities/user.entity';
import { CreateUserDto, FilterUsersDto } from './users.dto';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private userRepo: Repository<User>) {}

  async createUser(dto: CreateUserDto) {
    const existing = await this.userRepo.findOne({ where: { email: dto.email } });
    if (existing) throw new ConflictException('Email already exists');
    const hashed = await bcrypt.hash(dto.password, 10);
    const user = this.userRepo.create({ ...dto, password: hashed });
    await this.userRepo.save(user);
    const { password, ...result } = user;
    return result;
  }

  async findAll(filter: FilterUsersDto) {
    const qb = this.userRepo
      .createQueryBuilder('user')
      .select([
        'user.id',
        'user.name',
        'user.email',
        'user.address',
        'user.role',
        'user.createdAt',
      ]);

    if (filter.name) qb.andWhere('user.name ILIKE :name', { name: `%${filter.name}%` });
    if (filter.email) qb.andWhere('user.email ILIKE :email', { email: `%${filter.email}%` });
    if (filter.address) qb.andWhere('user.address ILIKE :address', { address: `%${filter.address}%` });
    if (filter.role) qb.andWhere('user.role = :role', { role: filter.role });

    const validSortFields = ['name', 'email', 'address', 'role', 'createdAt'];
    const sortBy = filter.sortBy && validSortFields.includes(filter.sortBy) ? filter.sortBy : 'createdAt';
    const sortOrder = filter.sortOrder === 'ASC' ? 'ASC' : 'DESC';
    qb.orderBy(`user.${sortBy}`, sortOrder);

    return qb.getMany();
  }

  async findById(id: number) {
    const user = await this.userRepo.findOne({
      where: { id },
      relations: { stores: true },
    });
    if (!user) throw new NotFoundException('User not found');
    const { password, ...result } = user as any;
    return result;
  }

  async getDashboardStats() {
    const [totalUsers, totalAdmins, totalNormal, totalStoreOwners] =
      await Promise.all([
        this.userRepo.count(),
        this.userRepo.count({ where: { role: UserRole.ADMIN } }),
        this.userRepo.count({ where: { role: UserRole.NORMAL } }),
        this.userRepo.count({ where: { role: UserRole.STORE_OWNER } }),
      ]);
    return { totalUsers, totalAdmins, totalNormal, totalStoreOwners };
  }
}
