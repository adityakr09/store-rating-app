import {
  Controller,
  Post,
  Patch,
  Body,
  Param,
  UseGuards,
  Request,
  Get,
} from '@nestjs/common';
import { RatingsService } from './ratings.service';
import { SubmitRatingDto, UpdateRatingDto } from './ratings.dto';
import { JwtAuthGuard, RolesGuard } from '../auth/auth.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@Controller('ratings')
@UseGuards(JwtAuthGuard)
export class RatingsController {
  constructor(private ratingsService: RatingsService) {}

  @Roles(UserRole.NORMAL)
  @UseGuards(RolesGuard)
  @Post()
  submitRating(@Request() req, @Body() dto: SubmitRatingDto) {
    return this.ratingsService.submitRating(req.user.id, dto);
  }

  @Roles(UserRole.NORMAL)
  @UseGuards(RolesGuard)
  @Patch(':id')
  updateRating(
    @Request() req,
    @Param('id') id: string,
    @Body() dto: UpdateRatingDto,
  ) {
    return this.ratingsService.updateRating(req.user.id, +id, dto);
  }

  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  @Get('total-count')
  getTotalCount() {
    return this.ratingsService.getTotalCount();
  }
}
