import {
  Controller,
  Get,
  Patch,
  Delete,
  Post,
  UseGuards,
  Body,
  HttpCode,
} from '@nestjs/common';
import { User as UserType } from 'generated/prisma/client';
import { User } from 'src/auth/decorator';
import { JwtGuard } from 'src/auth/guard';
import { UserService } from './user.service';

@UseGuards(JwtGuard)
@Controller('users')
export class UserController {
  constructor(private userService: UserService) {}

  @Get('me')
  getMe(@User() user: UserType): any {
    return user;
  }

  @Get('profile')
  getProfile(@User('id') userId: number) {
    return this.userService.getProfile(userId);
  }

  @Patch('profile')
  updateProfile(
    @User('id') userId: number,
    @Body() data: { firstName?: string; lastName?: string; username?: string },
  ) {
    return this.userService.updateProfile(userId, data);
  }

  @Post('change-password')
  changePassword(
    @User('id') userId: number,
    @Body() payload: { currentPassword: string; newPassword: string },
  ) {
    return this.userService.changePassword(
      userId,
      payload.currentPassword,
      payload.newPassword,
    );
  }

  @Get('export')
  exportData(@User('id') userId: number) {
    return this.userService.exportUserData(userId);
  }

  @Delete('account')
  @HttpCode(200)
  deleteAccount(
    @User('id') userId: number,
    @Body() payload: { password: string },
  ) {
    return this.userService.deleteAccount(userId, payload.password);
  }

  @Get('stats')
  getUserStats(@User('id') userId: number) {
    return this.userService.getUserStats(userId);
  }
}
