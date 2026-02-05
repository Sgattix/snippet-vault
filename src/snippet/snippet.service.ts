import { Injectable } from '@nestjs/common';
import { Snippet } from 'generated/prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { SnippetDto } from './dto';
@Injectable()
export class SnippetService {
  constructor(private prisma: PrismaService) {}

  async getUserSnippets(
    userId: string,
    filters?: {
      search?: string;
      tags?: string[];
      languages?: string[];
      sortBy?:
        | 'newest'
        | 'oldest'
        | 'last-updated'
        | 'first-updated'
        | 'title-asc'
        | 'title-desc'
        | 'language';
      favoritesOnly?: boolean;
      folder?: string;
      page?: number;
      limit?: number;
    },
  ): Promise<{ data: Snippet[]; total: number; page: number; limit: number }> {
    const where: any = { authorid: +userId };

    // Add search filter
    if (filters?.search) {
      const searchLower = filters.search.toLowerCase();
      where.OR = [
        { title: { contains: searchLower } },
        { description: { contains: searchLower } },
        { language: { contains: searchLower } },
        {
          tags: {
            some: {
              tag: {
                name: { contains: searchLower },
              },
            },
          },
        },
      ];
    }

    // Add language filter
    if (filters?.languages && filters.languages.length > 0) {
      where.language = { in: filters.languages };
    }

    // Add favorites filter
    if (filters?.favoritesOnly) {
      where.isFavourite = true;
    }

    // Add folder filter
    if (filters?.folder) {
      where.folder = filters.folder;
    }

    // Add sorting
    let orderBy: any = { createdAt: 'desc' }; // default: newest
    switch (filters?.sortBy) {
      case 'oldest':
        orderBy = { createdAt: 'asc' };
        break;
      case 'last-updated':
        orderBy = { updatedAt: 'desc' };
        break;
      case 'first-updated':
        orderBy = { updatedAt: 'asc' };
        break;
      case 'title-asc':
        orderBy = { title: 'asc' };
        break;
      case 'title-desc':
        orderBy = { title: 'desc' };
        break;
      case 'language':
        orderBy = { language: 'asc' };
        break;
    }

    // Get total count before pagination
    const total = await this.prisma.snippet.count({ where });

    // Apply pagination
    const page = filters?.page || 1;
    const limit = filters?.limit || 20;
    const skip = (page - 1) * limit;

    const snippets = await this.prisma.snippet.findMany({
      where,
      orderBy,
      skip,
      take: limit,
      include: {
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });

    // Filter by tags (AND logic - must have ALL selected tags)
    let filteredSnippets = snippets;
    if (filters?.tags && filters.tags.length > 0) {
      filteredSnippets = snippets.filter((snippet) =>
        filters.tags!.every((selectedTag) =>
          snippet.tags.some(
            (st) => st.tag.name.toLowerCase() === selectedTag.toLowerCase(),
          ),
        ),
      );
    }

    // Flatten tags for consistent response format
    const data = filteredSnippets.map((snippet) => ({
      ...snippet,
      tags: snippet.tags.map((st) => st.tag),
    }));

    return { data, total, page, limit };
  }

  async getSnippetById(snippetId: string): Promise<Snippet | null> {
    return await this.prisma.snippet
      .findUnique({
        where: { id: snippetId },
        include: {
          tags: {
            include: {
              tag: true,
            },
          },
        },
      })
      .then((snippet) => {
        if (!snippet) return null;
        return {
          ...snippet,
          tags: snippet.tags.map((st) => st.tag),
        } as Snippet;
      });
  }

  async createSnippet(userId: number, data: SnippetDto): Promise<Snippet> {
    const { title, description, code, language, category, tags, isFavourite } =
      data;

    // Normalize tags (accept both string and { name }) and deduplicate
    const tagConnections = [];
    if (tags && tags.length > 0) {
      const tagNames = Array.from(
        new Set(
          tags
            .map((t: any) =>
              typeof t === 'string' ? t.trim() : t?.name?.trim() || '',
            )
            .filter((n) => !!n),
        ),
      );

      for (const tagName of tagNames) {
        const tag = await this.prisma.tag.upsert({
          where: { name: tagName },
          update: {},
          create: { name: tagName },
        });
        tagConnections.push({ tag: { connect: { id: tag.id } } });
      }
    }

    const snippet = await this.prisma.snippet.create({
      data: {
        title,
        description,
        code,
        language,
        category,
        tags: {
          create: tagConnections,
        },
        isFavourite: isFavourite ?? false,
        author: { connect: { id: userId } },
      },
      include: {
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });

    // Flatten tags
    return {
      ...snippet,
      tags: snippet.tags.map((st) => st.tag),
    } as Snippet;
  }

  async toggleFavorite(userId: number, snippetId: string): Promise<Snippet> {
    const snippet = await this.getSnippetById(snippetId);
    if (!snippet || snippet.authorid !== userId) {
      throw new Error('Snippet not found or access denied');
    }
    const updated = await this.prisma.snippet.update({
      where: { id: snippetId },
      data: { isFavourite: !snippet.isFavourite },
      include: {
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });
    return {
      ...updated,
      tags: updated.tags.map((st) => st.tag),
    } as Snippet;
  }

  async editSnippet(
    userId: number,
    snippetId: string,
    data: SnippetDto,
  ): Promise<Snippet> {
    const snippet = await this.getSnippetById(snippetId);
    if (!snippet || snippet.authorid !== +userId) {
      throw new Error('Snippet not found or access denied');
    }
    const { title, description, code, language, category, tags } = data;

    // Process tags - find or create them (accept both string and { name })
    const tagConnections = [];
    if (tags && tags.length > 0) {
      const tagNames = Array.from(
        new Set(
          tags
            .map((t: any) =>
              typeof t === 'string' ? t.trim() : t?.name?.trim() || '',
            )
            .filter((n) => !!n),
        ),
      );

      for (const tagName of tagNames) {
        const tag = await this.prisma.tag.upsert({
          where: { name: tagName },
          update: {},
          create: { name: tagName },
        });
        tagConnections.push({ tag: { connect: { id: tag.id } } });
      }
    }

    const updated = await this.prisma.snippet.update({
      where: { id: snippetId },
      data: {
        title,
        description,
        code,
        language,
        category,
        ...(tags && {
          tags: {
            deleteMany: {}, // Delete all existing connections
            create: tagConnections, // Create new ones
          },
        }),
      },
      include: {
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });

    // Flatten tags
    return {
      ...updated,
      tags: updated.tags.map((st) => st.tag),
    } as Snippet;
  }

  async deleteSnippet(
    userId: number,
    snippetId: string,
  ): Promise<{ message: string }> {
    const snippet = await this.getSnippetById(snippetId);
    if (!snippet || snippet.authorid !== userId) {
      throw new Error('Snippet not found or access denied');
    }
    await this.prisma.snippet.delete({
      where: { id: snippetId },
    });
    return { message: 'Snippet deleted successfully' };
  }

  async bulkDelete(userId: number, snippetIds: string[]) {
    const snippets = await this.prisma.snippet.findMany({
      where: { id: { in: snippetIds } },
    });

    // Check authorization for all snippets
    const unauthorized = snippets.filter((s) => s.authorid !== userId);
    if (unauthorized.length > 0) {
      throw new Error('Cannot delete snippets you do not own');
    }

    const result = await this.prisma.snippet.deleteMany({
      where: { id: { in: snippetIds } },
    });

    return {
      message: `Successfully deleted ${result.count} snippet(s)`,
      deleted: result.count,
    };
  }

  async exportSnippets(
    userId: number,
    snippetIds?: string[],
    format: 'json' | 'markdown' = 'json',
  ) {
    // Get snippets to export
    const where: any = { authorid: userId };
    if (snippetIds && snippetIds.length > 0) {
      where.id = { in: snippetIds };
    }

    const snippets = await this.prisma.snippet.findMany({
      where,
      include: {
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });

    // Flatten tags
    const data = snippets.map((snippet) => ({
      ...snippet,
      tags: snippet.tags.map((st) => st.tag),
    }));

    if (format === 'markdown') {
      return this.convertToMarkdown(data);
    }

    // JSON format
    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      count: data.length,
      snippets: data,
    };
  }

  private convertToMarkdown(snippets: any[]): string {
    let markdown = `# SnippetVault Export\n\nExported: ${new Date().toISOString()}\nTotal Snippets: ${snippets.length}\n\n---\n\n`;

    snippets.forEach((snippet, index) => {
      markdown += `## ${index + 1}. ${snippet.title}\n\n`;
      if (snippet.description) {
        markdown += `**Description:** ${snippet.description}\n\n`;
      }
      markdown += `**Language:** ${snippet.language}\n`;
      markdown += `**Category:** ${snippet.category || 'Uncategorized'}\n`;
      markdown += `**Tags:** ${snippet.tags.map((t: any) => t.name).join(', ') || 'None'}\n`;
      markdown += `**Created:** ${new Date(snippet.createdAt).toISOString()}\n\n`;
      markdown += '```' + snippet.language + '\n';
      markdown += snippet.code + '\n';
      markdown += '```\n\n';
    });

    return markdown;
  }

  async importSnippets(
    userId: number,
    snippets: SnippetDto[],
    mergeDuplicates: boolean = false,
  ) {
    const results = {
      imported: 0,
      skipped: 0,
      errors: [] as string[],
    };

    for (const snippetData of snippets) {
      try {
        // Check for duplicates if mergeDuplicates is enabled
        if (mergeDuplicates) {
          const existing = await this.prisma.snippet.findFirst({
            where: {
              authorid: userId,
              title: snippetData.title,
              language: snippetData.language,
            },
          });

          if (existing) {
            // Update existing snippet
            await this.editSnippet(userId, existing.id, snippetData);
            results.skipped++;
            continue;
          }
        }

        await this.createSnippet(userId, snippetData);
        results.imported++;
      } catch (error) {
        results.errors.push(
          `Failed to import "${snippetData.title}": ${error instanceof Error ? error.message : 'Unknown error'}`,
        );
      }
    }

    // Update user's export timestamp
    await this.prisma.user.update({
      where: { id: userId },
      data: { exportedAt: new Date() },
    });

    return {
      message: `Import complete: ${results.imported} imported, ${results.skipped} skipped`,
      results,
    };
  }

  // Folder operations
  async getFolders(userId: string | number) {
    const userId_num =
      typeof userId === 'string' ? parseInt(userId, 10) : userId;

    // Get user's declared folders
    const user = await this.prisma.user.findUnique({
      where: { id: userId_num },
      select: { folders: true },
    });

    let declaredFolders: string[] = [];
    if (user?.folders) {
      try {
        declaredFolders = JSON.parse(user.folders);
      } catch {
        declaredFolders = [];
      }
    }

    const snippets = await this.prisma.snippet.findMany({
      where: { authorid: userId_num },
      select: { folder: true },
      distinct: ['folder'],
    });

    const snippetFolders = snippets.map((s) => s.folder).filter(Boolean);

    const allFolders = Array.from(
      new Set([...declaredFolders, ...snippetFolders]),
    );

    const hasUncategorized = snippets.some(
      (s) => !s.folder || s.folder === 'Uncategorized',
    );

    const uniqueFolders = allFolders.filter((f) => f && f !== 'Uncategorized');
    if (hasUncategorized) {
      uniqueFolders.unshift('Uncategorized');
    }

    const folderTree: any = {};
    uniqueFolders.forEach((folder) => {
      const parts = (folder || 'Uncategorized').split('/');
      let current = folderTree;

      parts.forEach((part, index) => {
        if (!current[part]) {
          current[part] = { _count: 0, children: {} };
        }
        if (index === parts.length - 1) {
          // Count snippets in this exact folder
          const snippetCount = snippets.filter(
            (s) => s.folder === folder,
          ).length;
          current[part]._count = snippetCount;
        }
        current = current[part].children;
      });
    });

    return {
      folders: uniqueFolders,
      tree: folderTree,
    };
  }

  async createFolder(userId: string | number, folderPath: string) {
    const userId_num =
      typeof userId === 'string' ? parseInt(userId, 10) : userId;

    // Get user's current folders
    const user = await this.prisma.user.findUnique({
      where: { id: userId_num },
      select: { folders: true },
    });

    let folders: string[] = [];
    if (user?.folders) {
      try {
        folders = JSON.parse(user.folders);
      } catch {
        folders = [];
      }
    }

    // Check if folder already exists
    if (folders.includes(folderPath)) {
      return {
        message: `Folder "${folderPath}" already exists`,
        folder: folderPath,
      };
    }

    // Add new folder
    folders.push(folderPath);
    await this.prisma.user.update({
      where: { id: userId_num },
      data: { folders: JSON.stringify(folders) },
    });

    return {
      message: `Folder "${folderPath}" created successfully`,
      folder: folderPath,
    };
  }

  async moveToFolder(
    userId: string | number,
    snippetId: string,
    folderPath: string,
  ) {
    const userId_num =
      typeof userId === 'string' ? parseInt(userId, 10) : userId;

    const snippet = await this.prisma.snippet.findUnique({
      where: { id: snippetId },
    });

    if (!snippet) {
      throw new Error('Snippet not found');
    }

    if (snippet.authorid !== userId_num) {
      throw new Error('Unauthorized');
    }

    const updated = await this.prisma.snippet.update({
      where: { id: snippetId },
      data: { folder: folderPath },
      include: {
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });

    return {
      message: `Snippet moved to "${folderPath}"`,
      snippet: updated,
    };
  }

  async getSnippetsByFolder(userId: string | number, folderPath: string) {
    const userId_num =
      typeof userId === 'string' ? parseInt(userId, 10) : userId;

    const snippets = await this.prisma.snippet.findMany({
      where: {
        authorid: userId_num,
        folder: folderPath || 'Uncategorized',
      },
      include: {
        tags: {
          include: {
            tag: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return {
      folder: folderPath,
      snippets,
      count: snippets.length,
    };
  }

  async deleteFolder(userId: string | number, folderPath: string) {
    const userId_num =
      typeof userId === 'string' ? parseInt(userId, 10) : userId;

    const updated = await this.prisma.snippet.updateMany({
      where: {
        authorid: userId_num,
        folder: folderPath,
      },
      data: { folder: 'Uncategorized' },
    });

    return {
      message: `Folder "${folderPath}" deleted. ${updated.count} snippets moved to Uncategorized.`,
      count: updated.count,
    };
  }

  async renameFolder(
    userId: string | number,
    oldPath: string,
    newPath: string,
  ) {
    const userId_num =
      typeof userId === 'string' ? parseInt(userId, 10) : userId;

    // Check if new path already exists
    const existingFolder = await this.prisma.snippet.findFirst({
      where: {
        authorid: userId_num,
        folder: newPath,
      },
    });

    if (existingFolder) {
      throw new Error(`Folder "${newPath}" already exists`);
    }

    // Update all snippets with old folder to new folder
    const updated = await this.prisma.snippet.updateMany({
      where: {
        authorid: userId_num,
        folder: oldPath,
      },
      data: { folder: newPath },
    });

    return {
      message: `Folder renamed from "${oldPath}" to "${newPath}". ${updated.count} snippets updated.`,
      count: updated.count,
      success: true,
    };
  }
}
