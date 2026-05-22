import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto, FilterUsersDto } from './users.dto';
import { JwtAuthGuard, RolesGuard } from '../auth/auth.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from './entities/user.entity';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Roles(UserRole.ADMIN)
  @Post()
  createUser(@Body() dto: CreateUserDto) {
    return this.usersService.createUser(dto);
  }

  @Roles(UserRole.ADMIN)
  @Get()
  findAll(@Query() filter: FilterUsersDto) {
    return this.usersService.findAll(filter);
  }

  @Roles(UserRole.ADMIN)
  @Get('dashboard-stats')
  getDashboardStats() {
    return this.usersService.getDashboardStats();
  }

  @Roles(UserRole.ADMIN)
  @Get(':id')
  findById(@Param('id') id: string) {
    return this.usersService.findById(+id);
  }
}
