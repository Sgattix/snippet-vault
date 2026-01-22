import { Module } from '@nestjs/common';
import { SnippetController } from './snippet.controller';
import { PublicController } from './public.controller';
import { SnippetService } from './snippet.service';
import { SnippetVersionService } from './snippet-version.service';
import { SnippetSyncService } from './snippet-sync.service';
import { SnippetShareService } from './snippet-share.service';

@Module({
  controllers: [SnippetController, PublicController],
  providers: [
    SnippetService,
    SnippetVersionService,
    SnippetSyncService,
    SnippetShareService,
  ],
})
export class SnippetModule {}
