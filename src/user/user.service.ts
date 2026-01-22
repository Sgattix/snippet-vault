import { Injectable, BadRequestException } from '@nestjs/common';import { PrismaService } from 'src/prisma/prisma.service';
import * as argon from 'argon2';

@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}

  async getProfile(userId: number) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async updateProfile(
    userId: number,
    data: { firstName?: string; lastName?: string; username?: string },
  ) {
    // Check if new username is already taken
    if (data.username) {
      const existingUser = await this.prisma.user.findUnique({
        where: { username: data.username },
      });
      if (existingUser && existingUser.id !== userId) {
        throw new BadRequestException('Username already taken');
      }
    }

    return this.prisma.user.update({
      where: { id: userId },
      data,
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
      },
    });
  }

  async changePassword(
    userId: number,
    currentPassword: string,
    newPassword: string,
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    // Verify current password
    const pwMatches = await argon.verify(user.hash, currentPassword);
    if (!pwMatches) {
      throw new BadRequestException('Current password is incorrect');
    }

    // Hash new password
    const newHash = await argon.hash(newPassword);

    await this.prisma.user.update({
      where: { id: userId },
      data: { hash: newHash },
    });

    return { message: 'Password changed successfully' };
  }

  async exportUserData(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        snippets: {
          include: {
            tags: {
              include: { tag: true },
            },
          },
        },
      },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    const sanitized = {
      profile: {
        id: user.id,
        email: user.email,
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      snippets: user.snippets.map((s) => ({
        ...s,
        tags: s.tags.map((t) => t.tag),
      })),
      exportedAt: new Date().toISOString(),
    };

    return sanitized;
  }

  async deleteAccount(userId: number, password: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    // Verify password before deletion
    const pwMatches = await argon.verify(user.hash, password);
    if (!pwMatches) {
      throw new BadRequestException('Password is incorrect');
    }

    // Delete all user's snippets and related data (cascading)
    await this.prisma.user.delete({
      where: { id: userId },
    });

    return { message: 'Account and all associated data deleted successfully' };
  }

  async getUserStats(userId: number) {
    const snippets = await this.prisma.snippet.findMany({
      where: { authorid: userId },
    });

    const favorites = snippets.filter((s) => s.isFavourite).length;
    const languages = new Set(snippets.map((s) => s.language)).size;

    return {
      totalSnippets: snippets.length,
      favoriteSnippets: favorites,
      uniqueLanguages: languages,
      createdAt: (
        await this.prisma.user.findUnique({
          where: { id: userId },
          select: { createdAt: true },
        })
      )?.createdAt,
    };
  }
}
