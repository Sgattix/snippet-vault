import { createParamDecorator, ExecutionContext } from '@nestjs/common';
export const Snippet = createParamDecorator(
  (data: string | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    if (data) {
      return request.snippet[data];
    }

    return request.snippet;
  },
);
