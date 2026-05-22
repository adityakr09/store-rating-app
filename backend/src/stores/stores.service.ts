import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Store } from './entities/store.entity';
import { Rating } from '../ratings/entities/rating.entity';
import { CreateStoreDto, FilterStoresDto } from './stores.dto';

@Injectable()
export class StoresService {
  constructor(
    @InjectRepository(Store) private storeRepo: Repository<Store>,
    @InjectRepository(Rating) private ratingRepo: Repository<Rating>,
  ) {}

  async createStore(dto: CreateStoreDto) {
    const store = this.storeRepo.create(dto);
    return this.storeRepo.save(store);
  }

  async findAll(filter: FilterStoresDto, userId?: number) {
    const qb = this.storeRepo
      .createQueryBuilder('store')
      .leftJoin('store.ratings', 'rating')
      .addSelect('AVG(rating.value)', 'avgRating')
      .addSelect('COUNT(rating.id)', 'ratingCount')
      .groupBy('store.id');

    if (filter.name)
      qb.andWhere('store.name ILIKE :name', { name: `%${filter.name}%` });
    if (filter.address)
      qb.andWhere('store.address ILIKE :address', { address: `%${filter.address}%` });

    const validSortFields = ['name', 'email', 'address', 'createdAt'];
    const sortBy = filter.sortBy && validSortFields.includes(filter.sortBy) ? filter.sortBy : 'createdAt';
    const sortOrder = filter.sortOrder === 'ASC' ? 'ASC' : 'DESC';
    qb.orderBy(`store.${sortBy}`, sortOrder);

    const raw = await qb.getRawAndEntities();

    // If normal user, load their ratings separately
    let userRatingsMap: Record<number, any> = {};
    if (userId) {
      const userRatings = await this.ratingRepo.find({ where: { userId } });
      userRatings.forEach((r) => { userRatingsMap[r.storeId] = r; });
    }

    return raw.entities.map((store, i) => ({
      ...store,
      averageRating: raw.raw[i]?.avgRating
        ? parseFloat(raw.raw[i].avgRating).toFixed(1)
        : null,
      ratingCount: parseInt(raw.raw[i]?.ratingCount || '0'),
      userRating: userId ? (userRatingsMap[store.id] || null) : undefined,
    }));
  }

  async findById(id: number) {
    const store = await this.storeRepo.findOne({
      where: { id },
      relations: { owner: true, ratings: { user: true } },
    });
    if (!store) throw new NotFoundException('Store not found');
    const avg =
      store.ratings.length > 0
        ? store.ratings.reduce((a, b) => a + b.value, 0) / store.ratings.length
        : null;
    return { ...store, averageRating: avg ? avg.toFixed(1) : null };
  }

  async getOwnerDashboard(ownerId: number) {
    const store = await this.storeRepo.findOne({
      where: { ownerId },
      relations: { ratings: { user: true } },
    });
    if (!store) throw new NotFoundException('No store found for this owner');
    const avg =
      store.ratings.length > 0
        ? store.ratings.reduce((a, b) => a + b.value, 0) / store.ratings.length
        : null;
    return {
      store: {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
      },
      averageRating: avg ? avg.toFixed(1) : null,
      totalRatings: store.ratings.length,
      raters: store.ratings.map((r) => ({
        id: r.id,
        value: r.value,
        user: {
          id: r.user?.id,
          name: r.user?.name,
          email: r.user?.email,
        },
        submittedAt: r.createdAt,
      })),
    };
  }

  async getTotalCount() {
    return this.storeRepo.count();
  }
}
