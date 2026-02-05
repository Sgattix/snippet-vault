import {  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
  Body,
  Put,
  Delete,
  Query,
  HttpCode,
} from '@nestjs/common';
import { SnippetService } from './snippet.service';
import { SnippetVersionService } from './snippet-version.service';
import { SnippetSyncService } from './snippet-sync.service';
import { SnippetShareService } from './snippet-share.service';
import { JwtGuard } from 'src/auth/guard';
import { User } from 'src/auth/decorator';
import { SnippetDto } from './dto';

@Controller('snippets')
@UseGuards(JwtGuard)
export class SnippetController {
  constructor(
    private snippetService: SnippetService,
    private versionService: SnippetVersionService,
    private syncService: SnippetSyncService,
    private shareService: SnippetShareService,
  ) {}

  @Get('folders/list')
  getFolders(@User('id') userId: string) {
    return this.snippetService.getFolders(userId);
  }

  @Get('folders/by-path')
  getSnippetsByFolder(
    @User('id') userId: string,
    @Query('folder') folderPath?: string,
  ) {
    return this.snippetService.getSnippetsByFolder(
      userId,
      folderPath || 'Uncategorized',
    );
  }

  @Post('folders/create')
  createFolder(
    @User('id') userId: string,
    @Body() payload: { folderPath: string },
  ) {
    return this.snippetService.createFolder(userId, payload.folderPath);
  }

  @Delete('folders/:folderPath')
  deleteFolder(
    @User('id') userId: string,
    @Param('folderPath') folderPath: string,
  ) {
    return this.snippetService.deleteFolder(
      userId,
      decodeURIComponent(folderPath),
    );
  }

  @Patch('folders/:folderPath')
  async renameFolder(
    @User('id') userId: string,
    @Param('folderPath') folderPath: string,
    @Body() payload: { newPath: string },
  ) {
    try {
      return await this.snippetService.renameFolder(
        userId,
        decodeURIComponent(folderPath),
        payload.newPath,
      );
    } catch (error: any) {
      return {
        success: false,
        message: error.message,
      };
    }
  }

  @Get()
  getUserSnippets(
    @User('id') userId: string,
    @Query('search') search?: string,
    @Query('tags') tags?: string,
    @Query('languages') languages?: string,
    @Query('sortBy') sortBy?: string,
    @Query('favoritesOnly') favoritesOnly?: string,
    @Query('folder') folder?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const parsedTags = tags ? tags.split(',').map((t) => t.trim()) : [];
    const parsedLanguages = languages
      ? languages.split(',').map((l) => l.trim())
      : [];
    const isFavoritesOnly = favoritesOnly === 'true';
    const pageNum = page ? parseInt(page, 10) : 1;
    const limitNum = limit ? parseInt(limit, 10) : 20;

    return this.snippetService.getUserSnippets(userId, {
      search: search || '',
      tags: parsedTags,
      languages: parsedLanguages,
      sortBy: (sortBy as any) || 'newest',
      favoritesOnly: isFavoritesOnly,
      folder: folder || undefined,
      page: pageNum,
      limit: limitNum,
    });
  }

  @Get(':id')
  getSnippetById(@User('id') userId: number, @Param('id') id: string) {
    return this.snippetService.getSnippetById(id);
  }

  @Post()
  createSnippet(@User('id') userId: number, @Body() snippetData: SnippetDto) {
    return this.snippetService.createSnippet(userId, snippetData);
  }

  @Patch(':id/favorite')
  toggleFavorite(@User('id') userId: number, @Param('id') id: string) {
    return this.snippetService.toggleFavorite(userId, id);
  }

  @Put(':id')
  editSnippet(
    @User('id') userId: number,
    @Param('id') id: string,
    @Body() snippetData: SnippetDto,
  ) {
    return this.snippetService.editSnippet(userId, id, snippetData);
  }

  @Delete(':id')
  deleteSnippet(@User('id') userId: number, @Param('id') id: string) {
    return this.snippetService.deleteSnippet(userId, id);
  }

  @Get(':id/versions')
  getVersionHistory(@User('id') userId: number, @Param('id') id: string) {
    return this.versionService.getVersionHistory(id);
  }

  @Get('versions/:versionId')
  getVersion(@Param('versionId') versionId: string) {
    return this.versionService.getVersion(versionId);
  }

  @Post(':id/versions')
  createVersion(@User('id') userId: number, @Param('id') id: string) {
    return this.versionService.createVersion(id, userId);
  }

  @Post(':id/versions/:versionId/restore')
  restoreVersion(
    @User('id') userId: number,
    @Param('id') id: string,
    @Param('versionId') versionId: string,
  ) {
    return this.versionService.restoreVersion(id, versionId, userId);
  }

  @Post(':id/sync')
  syncSnippet(
    @User('id') userId: number,
    @Body()
    payload: {
      code: string;
      title: string;
      description?: string;
      clientVersion: number;
      lastModifiedAt: Date;
    },
    @Param('id') snippetId: string,
  ) {
    return this.syncService.syncSnippet(userId, {
      ...payload,
      snippetId,
    });
  }

  @Get(':id/sync-status')
  getSyncStatus(@Param('id') id: string) {
    return this.syncService.getSyncStatus(id);
  }

  @Post(':id/resolve-conflict')
  resolveConflict(
    @User('id') userId: number,
    @Param('id') id: string,
    @Body()
    payload: {
      resolution: 'client' | 'server' | 'merge';
      mergedCode?: string;
      mergedTitle?: string;
      mergedDescription?: string;
    },
  ) {
    return this.syncService.resolveConflict(
      id,
      userId,
      payload.resolution,
      payload.mergedCode,
      payload.mergedTitle,
      payload.mergedDescription,
    );
  }

  @Post(':id/share')
  createShare(
    @User('id') userId: number,
    @Param('id') id: string,
    @Body()
    payload: {
      isPublic?: boolean;
      accessLevel?: 'read' | 'write';
      expiresAt?: Date;
    },
  ) {
    return this.shareService.createShare(
      id,
      userId,
      payload.isPublic,
      payload.accessLevel,
      payload.expiresAt,
    );
  }

  @Get(':id/shares')
  listShares(@User('id') userId: number, @Param('id') id: string) {
    return this.shareService.listShares(id, userId);
  }

  @Delete('share/:shareId')
  deleteShare(@User('id') userId: number, @Param('shareId') shareId: string) {
    return this.shareService.deleteShare(shareId, userId);
  }

  @Post(':id/shares/revoke-all')
  @HttpCode(200)
  revokeAllShares(@User('id') userId: number, @Param('id') id: string) {
    return this.shareService.revokeAllShares(id, userId);
  }

  @Delete()
  @HttpCode(200)
  bulkDelete(
    @User('id') userId: number,
    @Body() payload: { snippetIds: string[] },
  ) {
    return this.snippetService.bulkDelete(userId, payload.snippetIds);
  }

  @Post('export')
  exportSnippets(
    @User('id') userId: number,
    @Body() payload?: { snippetIds?: string[]; format?: 'json' | 'markdown' },
  ) {
    return this.snippetService.exportSnippets(
      userId,
      payload?.snippetIds,
      payload?.format || 'json',
    );
  }

  @Post('import')
  importSnippets(
    @User('id') userId: number,
    @Body() payload: { snippets: SnippetDto[]; mergeDuplicates?: boolean },
  ) {
    return this.snippetService.importSnippets(
      userId,
      payload.snippets,
      payload.mergeDuplicates,
    );
  }

  @Patch(':id/move-to-folder')
  moveToFolder(
    @User('id') userId: string,
    @Param('id') snippetId: string,
    @Body() payload: { folderPath: string },
  ) {
    return this.snippetService.moveToFolder(
      userId,
      snippetId,
      payload.folderPath,
    );
  }
}
