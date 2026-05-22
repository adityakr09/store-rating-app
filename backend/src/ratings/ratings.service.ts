import {
  Injectable,
  ConflictException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Rating } from './entities/rating.entity';
import { SubmitRatingDto, UpdateRatingDto } from './ratings.dto';

@Injectable()
export class RatingsService {
  constructor(@InjectRepository(Rating) private ratingRepo: Repository<Rating>) {}

  async submitRating(userId: number, dto: SubmitRatingDto) {
    const existing = await this.ratingRepo.findOne({
      where: { userId, storeId: dto.storeId },
    });
    if (existing) throw new ConflictException('You have already rated this store. Use the update endpoint.');
    const rating = this.ratingRepo.create({ userId, storeId: dto.storeId, value: dto.value });
    return this.ratingRepo.save(rating);
  }

  async updateRating(userId: number, ratingId: number, dto: UpdateRatingDto) {
    const rating = await this.ratingRepo.findOne({ where: { id: ratingId } });
    if (!rating) throw new NotFoundException('Rating not found');
    if (rating.userId !== userId) throw new ForbiddenException('Not your rating');
    rating.value = dto.value;
    return this.ratingRepo.save(rating);
  }

  async getTotalCount() {
    return this.ratingRepo.count();
  }
}
