import { Injectable } from '@nestjs/common';import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class SnippetVersionService {
  constructor(private prisma: PrismaService) {}

  async createVersion(snippetId: string, userId: number, changeNote?: string) {
    const snippet = await this.prisma.snippet.findUnique({
      where: { id: snippetId },
    });

    if (!snippet) {
      throw new Error('Snippet not found');
    }

    const latestVersion = await (this.prisma as any).snippetVersion.findFirst({
      where: { snippetId },
      orderBy: { versionNumber: 'desc' },
    });

    const nextVersionNumber = (latestVersion?.versionNumber || 0) + 1;

    return (this.prisma as any).snippetVersion.create({
      data: {
        snippetId,
        code: snippet.code,
        title: snippet.title,
        description: snippet.description,
        changedBy: userId,
        changeNote,
        versionNumber: nextVersionNumber,
      },
    });
  }

  async getVersionHistory(snippetId: string) {
    return (this.prisma as any).snippetVersion.findMany({
      where: { snippetId },
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: { id: true, username: true, email: true },
        },
      },
    });
  }

  async getVersion(versionId: string) {
    return (this.prisma as any).snippetVersion.findUnique({
      where: { id: versionId },
      include: {
        user: {
          select: { id: true, username: true, email: true },
        },
      },
    });
  }

  async restoreVersion(snippetId: string, versionId: string, userId: number) {
    const version = await (this.prisma as any).snippetVersion.findUnique({
      where: { id: versionId },
    });

    if (!version || version.snippetId !== snippetId) {
      throw new Error('Version not found');
    }

    // Create new version before restoring
    await this.createVersion(
      snippetId,
      userId,
      `Restored from v${version.versionNumber}`,
    );

    // Update snippet with restored content
    return this.prisma.snippet.update({
      where: { id: snippetId },
      data: {
        code: version.code,
        title: version.title,
        description: version.description,
      },
    });
  }
}
