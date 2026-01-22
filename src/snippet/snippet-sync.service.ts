import { Injectable, BadRequestException } from '@nestjs/common';import { PrismaService } from 'src/prisma/prisma.service';

interface SyncPayload {
  snippetId: string;
  code: string;
  title: string;
  description?: string;
  clientVersion: number;
  lastModifiedAt: Date;
}

@Injectable()
export class SnippetSyncService {
  constructor(private prisma: PrismaService) {}

  async syncSnippet(userId: number, payload: SyncPayload) {
    const snippet = await this.prisma.snippet.findUnique({
      where: { id: payload.snippetId },
    });

    if (!snippet) {
      throw new BadRequestException('Snippet not found');
    }

    if (snippet.authorid !== userId) {
      throw new BadRequestException('Unauthorized');
    }

    // Cast to get access to new fields
    const snippetData = snippet as any;

    // Check for conflict
    if (payload.clientVersion !== snippetData.clientVersion) {
      return this.handleConflict(snippetData, payload);
    }

    // No conflict - update snippet
    return this.prisma.snippet.update({
      where: { id: payload.snippetId },
      data: {
        code: payload.code,
        title: payload.title,
        description: payload.description,
      },
    });
  }

  private async handleConflict(snippet: any, payload: SyncPayload) {
    // Store conflict data for user to resolve
    const conflictData = {
      clientVersion: payload.clientVersion,
      serverVersion: snippet.clientVersion,
      clientCode: payload.code,
      serverCode: snippet.code,
      clientTitle: payload.title,
      serverTitle: snippet.title,
      clientDescription: payload.description,
      serverDescription: snippet.description,
      timestamp: new Date().toISOString(),
    };

    const updated = await (this.prisma as any).snippet.update({
      where: { id: snippet.id },
      data: {
        syncStatus: 'conflict',
        conflictData: JSON.stringify(conflictData),
      },
    });

    return {
      status: 'conflict',
      conflict: conflictData,
      snippet: updated,
    };
  }

  async resolveConflict(
    snippetId: string,
    userId: number,
    resolution: 'client' | 'server' | 'merge',
    mergedCode?: string,
    mergedTitle?: string,
    mergedDescription?: string,
  ) {
    const snippet = await (this.prisma as any).snippet.findUnique({
      where: { id: snippetId },
    });

    if (!snippet || snippet.syncStatus !== 'conflict') {
      throw new BadRequestException('No conflict to resolve');
    }

    const updateData: any = {
      syncStatus: 'synced',
      conflictData: null,
      clientVersion: snippet.clientVersion + 1,
      lastModifiedBy: userId,
    };

    if (resolution === 'merge') {
      updateData.code = mergedCode;
      updateData.title = mergedTitle;
      updateData.description = mergedDescription;
    }
    // 'client' and 'server' keep current data as-is

    return (this.prisma as any).snippet.update({
      where: { id: snippetId },
      data: updateData,
    });
  }

  async getSyncStatus(snippetId: string) {
    return (this.prisma as any).snippet.findUnique({
      where: { id: snippetId },
      select: {
        id: true,
        clientVersion: true,
        syncStatus: true,
        conflictData: true,
        updatedAt: true,
      },
    });
  }
}
