import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtModule } from '@nestjs/jwt';
import { JwtStrategy } from './strategy';
import { MailerService } from 'src/mailer/mailer.service';
import { DeviceService } from './device.service';

@Module({
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, MailerService, DeviceService],
  imports: [JwtModule.register({})],
})
export class AuthModule {}
