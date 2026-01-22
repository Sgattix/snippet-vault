import { Controller, Get, Param } from '@nestjs/common';import { SnippetShareService } from './snippet-share.service';

@Controller('public')
export class PublicController {
  constructor(private shareService: SnippetShareService) {}

  @Get('snippets/:shareToken')
  getSharedSnippet(@Param('shareToken') shareToken: string) {
    return this.shareService.getSharedSnippet(shareToken);
  }
}
