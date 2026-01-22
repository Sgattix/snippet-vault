import { Injectable, BadRequestException } from '@nestjs/common';import { PrismaService } from 'src/prisma/prisma.service';
import { AuthDto } from './dto';
import * as argon from 'argon2';
import { PrismaClientKnownRequestError } from 'generated/prisma/internal/prismaNamespace';
import { ForbiddenException } from '@nestjs/common/exceptions';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { getDigitalCode } from 'node-verification-code';
import { MailerService } from 'src/mailer/mailer.service';
import { DeviceService } from './device.service';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
    private config: ConfigService,
    private mailerService: MailerService,
    private deviceService: DeviceService,
  ) {}

  async signUp(dto: AuthDto) {
    const hash = await argon.hash(dto.password);
    const verificationCode = getDigitalCode(6).toString();

    try {
      await this.prisma.user.create({
        data: {
          email: dto.email,
          hash,
          username: dto.username,
          verificationCode,
        },
        select: {
          id: true,
          email: true,
          username: true,
        },
      });

      await this.mailerService.sendVerificationEmail(
        dto.email,
        verificationCode,
      );
      return { message: 'User created. Please verify your email.' };
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ForbiddenException('Credentials taken');
        }
      }
      throw error;
    }
  }

  async verifyEmail(email: string, code: string) {
    if (!email || !code) {
      throw new BadRequestException('Missing email or code');
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const normalizedCode = String(code).trim();

    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user || user.verificationCode !== normalizedCode) {
      throw new ForbiddenException('Invalid verification code');
    }

    await this.prisma.user.update({
      where: { email: normalizedEmail },
      data: { verificationCode: null },
    });

    return { message: 'Email verified successfully' };
  }

  async signIn(dto: AuthDto, userAgent?: string, ipAddress?: string) {
    const user = await this.prisma.user.findFirst({
      where: {
        OR: [{ email: dto.email }, { username: dto.username }],
      },
      select: {
        id: true,
        email: true,
        username: true,
        hash: true,
        verificationCode: true,
      },
    });
    if (!user) throw new ForbiddenException('Incorrect credentials');

    const pwMatches = await argon.verify(user.hash, dto.password);
    if (!pwMatches) throw new ForbiddenException('Incorrect credentials');

    const isVerified = user.verificationCode === null;
    if (!isVerified) {
      throw new ForbiddenException('Email not verified');
    }

    delete user.hash;
    return this.signToken(
      user.id,
      user.email,
      user.username,
      userAgent,
      ipAddress,
    );
  }

  async signToken(
    userId: number,
    email: string,
    username: string,
    userAgent?: string,
    ipAddress?: string,
  ): Promise<{
    access_token: string;
    refresh_token: string;
    device_id: string;
  }> {
    const payload = { sub: userId, email, username };

    const access_token = await this.jwt.signAsync(payload, {
      secret: this.config.get('JWT_SECRET'),
      expiresIn: '15m',
    });

    const refresh_token = await this.jwt.signAsync(payload, {
      secret: this.config.get('JWT_REFRESH_SECRET'),
      expiresIn: '30d',
    });

    // Generate device info
    const deviceHash = this.deviceService.generateDeviceHash(
      userAgent,
      ipAddress,
    );
    const deviceName = this.deviceService.getDeviceNameFromUserAgent(userAgent);
    const refreshTokenHash = this.deviceService.hashToken(refresh_token);

    // Check if device already exists for this user
    const existingDevice = await this.prisma.device.findFirst({
      where: {
        userId,
        deviceHash,
      },
    });

    let device;
    if (existingDevice) {
      // Update existing device
      device = await this.prisma.device.update({
        where: { id: existingDevice.id },
        data: {
          refreshTokenHash,
          refreshToken: refresh_token,
          lastUsedAt: new Date(),
          expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
          isActive: true,
        },
      });
    } else {
      // Create new device - this is a new login
      device = await this.prisma.device.create({
        data: {
          userId,
          name: deviceName,
          deviceHash,
          refreshTokenHash,
          refreshToken: refresh_token,
          ipAddress,
          userAgent,
          isActive: true,
          expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        },
      });

      // Send email notification for new device
      try {
        await this.mailerService.sendNewDeviceLoginNotification(
          email,
          deviceName,
          ipAddress,
          new Date().toLocaleString(),
        );
      } catch (error) {
        console.error('Failed to send new device notification email:', error);
        // Don't fail auth if email fails
      }
    }

    // Keep backwards compatibility - also update refreshToken on user model
    await this.prisma.user.update({
      where: { id: userId },
      data: { refreshToken: refresh_token },
    });

    return { access_token, refresh_token, device_id: device.id };
  }

  async refreshToken(token: string) {
    try {
      const payload = await this.jwt.verifyAsync(token, {
        secret: this.config.get('JWT_REFRESH_SECRET'),
      });

      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
      });

      if (!user) {
        throw new ForbiddenException('Invalid refresh token');
      }

      // Verify the token exists in a device
      const tokenHash = this.deviceService.hashToken(token);
      const device = await this.prisma.device.findFirst({
        where: {
          userId: user.id,
          refreshTokenHash: tokenHash,
          isActive: true,
        },
      });

      if (!device) {
        throw new ForbiddenException('Invalid refresh token');
      }

      // Generate new tokens for this device
      return this.signToken(user.id, user.email, user.username);
    } catch (error) {
      if (error instanceof ForbiddenException) {
        throw error;
      }
      throw new ForbiddenException('Invalid refresh token');
    }
  }

  async logout(userId: number) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { refreshToken: null },
    });

    // Deactivate all devices for this user
    await this.prisma.device.updateMany({
      where: { userId },
      data: { isActive: false },
    });

    return { message: 'Logged out successfully' };
  }

  async getDevices(userId: number) {
    const devices = await this.prisma.device.findMany({
      where: { userId },
      select: {
        id: true,
        name: true,
        isActive: true,
        lastUsedAt: true,
        createdAt: true,
        expiresAt: true,
        ipAddress: true,
      },
      orderBy: { lastUsedAt: 'desc' },
    });

    return { devices };
  }

  async revokeDevice(userId: number, deviceId: string) {
    const device = await this.prisma.device.findFirst({
      where: {
        id: deviceId,
        userId,
      },
    });

    if (!device) {
      throw new ForbiddenException('Device not found');
    }

    await this.prisma.device.update({
      where: { id: deviceId },
      data: { isActive: false },
    });

    return { message: 'Device revoked successfully' };
  }
}
