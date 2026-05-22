import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { StoresService } from './stores.service';
import { CreateStoreDto, FilterStoresDto } from './stores.dto';
import { JwtAuthGuard, RolesGuard } from '../auth/auth.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@Controller('stores')
@UseGuards(JwtAuthGuard)
export class StoresController {
  constructor(private storesService: StoresService) {}

  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  @Post()
  createStore(@Body() dto: CreateStoreDto) {
    return this.storesService.createStore(dto);
  }

  @Get()
  findAll(@Query() filter: FilterStoresDto, @Request() req) {
    const userId =
      req.user.role === UserRole.NORMAL ? req.user.id : undefined;
    return this.storesService.findAll(filter, userId);
  }

  @Roles(UserRole.STORE_OWNER)
  @UseGuards(RolesGuard)
  @Get('owner-dashboard')
  getOwnerDashboard(@Request() req) {
    return this.storesService.getOwnerDashboard(req.user.id);
  }

  @Get(':id')
  findById(@Param('id') id: string) {
    return this.storesService.findById(+id);
  }
}
