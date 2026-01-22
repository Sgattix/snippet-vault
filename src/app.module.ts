import { Module } from '@nestjs/common';import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { SnippetModule } from './snippet/snippet.module';
import { PrismaModule } from './prisma/prisma.module';
import { MailerModule } from './mailer/mailer.module';

@Module({
  imports: [
    AuthModule,
    UserModule,
    SnippetModule,
    PrismaModule,
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    MailerModule,
  ],
})
export class AppModule {}
