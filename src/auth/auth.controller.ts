import { Body, Controller, Post, UseGuards, Headers, Ip } from '@nestjs/common';import { AuthService } from './auth.service';import { AuthDto } from './dto';
import { JwtGuard } from './guard';
import { User } from './decorator';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('signup')
  signUp(@Body() dto: AuthDto) {
    return this.authService.signUp(dto);
  }

  @Post('verify-email')
  verifyEmail(@Body() body: { email: string; code: string }) {
    return this.authService.verifyEmail(body.email, body.code);
  }

  @Post('signin')
  signin(
    @Body() dto: AuthDto,
    @Headers('user-agent') userAgent: string,
    @Headers('x-forwarded-for') xForwardedFor: string,
    @Headers('x-real-ip') xRealIp: string,
    @Ip() ipAddress: string,
  ) {
    const realIp = xForwardedFor?.split(',')[0].trim() || xRealIp || ipAddress;
    return this.authService.signIn(dto, userAgent, realIp);
  }

  @Post('login')
  login(
    @Body() dto: AuthDto,
    @Headers('User-Agent') userAgent: string,
    @Headers('x-forwarded-for') xForwardedFor: string,
    @Headers('x-real-ip') xRealIp: string,
    @Ip() ipAddress: string,
  ) {
    const realIp = xForwardedFor?.split(',')[0].trim() || xRealIp || ipAddress;
    return this.authService.signIn(dto, userAgent, realIp);
  }

  @Post('refresh')
  refresh(@Body() body: { refresh_token: string }) {
    return this.authService.refreshToken(body.refresh_token);
  }

  @UseGuards(JwtGuard)
  @Post('logout')
  logout(@User('id') userId: number) {
    return this.authService.logout(userId);
  }

  @UseGuards(JwtGuard)
  @Post('devices')
  getDevices(@User('id') userId: number) {
    return this.authService.getDevices(userId);
  }

  @UseGuards(JwtGuard)
  @Post('devices/:deviceId/revoke')
  revokeDevice(@User('id') userId: number, @Body() body: { deviceId: string }) {
    return this.authService.revokeDevice(userId, body.deviceId);
  }
}
