import { Injectable } from '@nestjs/common';import { Snippet } from 'generated/prisma/client';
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
      page?: number;
      limit?: number;
    },
  ): Promise<{ data: Snippet[]; total: number; page: number; limit: number }> {
    const where: any = { authorid: +userId };

    // Add search filter
    if (filters?.search) {
      const searchLower = filters.search.toLowerCase();
      where.OR = [
        { title: { contains: searchLower, mode: 'insensitive' } },
        { description: { contains: searchLower, mode: 'insensitive' } },
        { language: { contains: searchLower, mode: 'insensitive' } },
        {
          tags: {
            some: {
              tag: {
                name: { contains: searchLower, mode: 'insensitive' },
              },
            },
          },
        },
      ];
    }

    // Add language filter
    if (filters?.languages && filters.languages.length > 0) {
      where.language = { in: filters.languages, mode: 'insensitive' };
    }

    // Add favorites filter
    if (filters?.favoritesOnly) {
      where.isFavourite = true;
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
}
