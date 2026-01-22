import { Injectable, BadRequestException } from '@nestjs/common';import { PrismaService } from 'src/prisma/prisma.service';
import * as crypto from 'crypto';

@Injectable()
export class SnippetShareService {
  constructor(private prisma: PrismaService) {}

  async createShare(
    snippetId: string,
    userId: number,
    isPublic: boolean = false,
    accessLevel: 'read' | 'write' = 'read',
    expiresAt?: Date,
  ) {
    const snippet = await this.prisma.snippet.findUnique({
      where: { id: snippetId },
    });

    if (!snippet || snippet.authorid !== userId) {
      throw new BadRequestException('Unauthorized');
    }

    const shareToken = crypto.randomBytes(32).toString('hex');

    return (this.prisma as any).snippetShare.create({
      data: {
        snippetId,
        sharedBy: userId,
        shareToken,
        isPublic,
        accessLevel,
        expiresAt,
      },
    });
  }

  async getSharedSnippet(shareToken: string) {
    const share = await (this.prisma as any).snippetShare.findUnique({
      where: { shareToken },
      include: {
        snippet: {
          include: {
            author: {
              select: { id: true, username: true },
            },
            tags: {
              include: { tag: true },
            },
          },
        },
      },
    });

    if (!share) {
      throw new BadRequestException('Invalid share token');
    }

    if (share.expiresAt && share.expiresAt < new Date()) {
      throw new BadRequestException('Share link has expired');
    }

    return share;
  }

  async listShares(snippetId: string, userId: number) {
    const snippet = await this.prisma.snippet.findUnique({
      where: { id: snippetId },
    });

    if (!snippet || snippet.authorid !== userId) {
      throw new BadRequestException('Unauthorized');
    }

    return (this.prisma as any).snippetShare.findMany({
      where: { snippetId },
      include: {
        user: {
          select: { id: true, username: true, email: true },
        },
      },
    });
  }

  async deleteShare(shareId: string, userId: number) {
    const share = await (this.prisma as any).snippetShare.findUnique({
      where: { id: shareId },
      include: { snippet: true },
    });

    if (!share || share.snippet.authorid !== userId) {
      throw new BadRequestException('Unauthorized');
    }

    return (this.prisma as any).snippetShare.delete({
      where: { id: shareId },
    });
  }

  async revokeAllShares(snippetId: string, userId: number) {
    const snippet = await this.prisma.snippet.findUnique({
      where: { id: snippetId },
    });

    if (!snippet || snippet.authorid !== userId) {
      throw new BadRequestException('Unauthorized');
    }

    return (this.prisma as any).snippetShare.deleteMany({
      where: { snippetId },
    });
  }
}
