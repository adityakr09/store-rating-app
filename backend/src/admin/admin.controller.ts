import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard, RolesGuard } from '../auth/auth.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { UsersService } from '../users/users.service';
import { StoresService } from '../stores/stores.service';
import { RatingsService } from '../ratings/ratings.service';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminController {
  constructor(
    private usersService: UsersService,
    private storesService: StoresService,
    private ratingsService: RatingsService,
  ) {}

  @Get('dashboard')
  async getDashboard() {
    const [userStats, totalStores, totalRatings] = await Promise.all([
      this.usersService.getDashboardStats(),
      this.storesService.getTotalCount(),
      this.ratingsService.getTotalCount(),
    ]);
    return { ...userStats, totalStores, totalRatings };
  }
}
